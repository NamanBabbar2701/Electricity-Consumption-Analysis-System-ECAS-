package com.electricity.service;

import com.electricity.dto.AlertDTO;
import com.electricity.exception.ResourceNotFoundException;
import com.electricity.model.Alert;
import com.electricity.model.AlertType;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.repository.AlertRepository;
import com.electricity.repository.ConsumerRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final ConsumerRepository consumerRepository;

    @Transactional
    public void createHighUsageAlert(String consumerId, int units) {
        Alert alert = Alert.builder()
                .consumerId(consumerId)
                .type(AlertType.HIGH_USAGE)
                .message(String.format(Locale.US, "High usage detected: %d units consumed this billing period.", units))
                .readFlag(false)
                .createdAt(Instant.now())
                .build();
        alertRepository.save(alert);
    }

    @Transactional
    public void createBillDueAlert(String consumerId, LocalDate dueDate, BigDecimal amount) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy");
        Alert alert = Alert.builder()
                .consumerId(consumerId)
                .type(AlertType.BILL_DUE)
                .message(String.format(Locale.US, "A new bill of ₹%s is due on %s.",
                        amount.toPlainString(), dueDate.format(formatter)))
                .readFlag(false)
                .createdAt(Instant.now())
                .build();
        alertRepository.save(alert);
    }

    @Transactional
    public void createOverdueAlert(String consumerId, String billId, BigDecimal amount) {
        boolean exists = alertRepository.findByConsumerIdOrderByCreatedAtDesc(consumerId).stream()
                .anyMatch(a -> a.getType() == AlertType.OVERDUE && a.getMessage().contains(billId));
        if (exists) {
            return;
        }
        Alert alert = Alert.builder()
                .consumerId(consumerId)
                .type(AlertType.OVERDUE)
                .message(String.format(Locale.US, "Bill %s is overdue. Outstanding amount ₹%s.", billId, amount.toPlainString()))
                .readFlag(false)
                .createdAt(Instant.now())
                .build();
        alertRepository.save(alert);
    }

    public List<AlertDTO> findForConsumer(String consumerId) {
        assertConsumerAccess(consumerId);
        return alertRepository.findByConsumerIdOrderByCreatedAtDesc(consumerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<AlertDTO> unreadForCurrentUser() {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return alertRepository.findByReadFlagOrderByCreatedAtDesc(false).stream()
                    .map(this::toDto)
                    .collect(Collectors.toList());
        }
        Consumer self = consumerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer profile not found"));
        return alertRepository.findByConsumerIdAndReadFlagOrderByCreatedAtDesc(self.getId(), false).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AlertDTO markRead(String alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found"));
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() != Role.ADMIN) {
            assertConsumerAccess(alert.getConsumerId());
        }
        alert.setReadFlag(true);
        Alert saved = alertRepository.save(alert);
        return toDto(saved);
    }

    private void assertConsumerAccess(String consumerId) {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        Consumer self = consumerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer profile not found"));
        if (!self.getId().equals(consumerId)) {
            throw new org.springframework.security.access.AccessDeniedException("Forbidden");
        }
    }

    private AlertDTO toDto(Alert alert) {
        String name = consumerRepository.findById(alert.getConsumerId())
                .map(Consumer::getName)
                .orElse("Unknown");
        return AlertDTO.builder()
                .id(alert.getId())
                .consumerId(alert.getConsumerId())
                .consumerName(name)
                .message(alert.getMessage())
                .type(alert.getType())
                .read(alert.isReadFlag())
                .createdAt(alert.getCreatedAt())
                .build();
    }
}
