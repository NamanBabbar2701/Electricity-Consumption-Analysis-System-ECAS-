package com.electricity.service;

import com.electricity.dto.ConsumerRequest;
import com.electricity.exception.ResourceNotFoundException;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.repository.ConsumerRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConsumerService {

    private final ConsumerRepository consumerRepository;

    public List<Consumer> findAll(String query) {
        requireAdmin();
        if (query == null || query.isBlank()) {
            return consumerRepository.findAll();
        }
        return consumerRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrMeterNumberContainingIgnoreCase(
                query.trim(), query.trim(), query.trim()
        );
    }

    public Consumer findById(String id) {
        Consumer consumer = consumerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found"));
        assertConsumerAccess(consumer);
        return consumer;
    }

    @Transactional
    public Consumer create(ConsumerRequest request) {
        requireAdmin();
        if (consumerRepository.findByMeterNumber(request.getMeterNumber()).isPresent()) {
            throw new IllegalArgumentException("Meter number already exists");
        }
        Consumer consumer = Consumer.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .address(request.getAddress())
                .meterNumber(request.getMeterNumber())
                .connectionType(request.getConnectionType())
                .registeredDate(LocalDate.now())
                .userId(StringUtils.hasText(request.getUserId()) ? request.getUserId() : null)
                .build();
        return consumerRepository.save(consumer);
    }

    @Transactional
    public Consumer update(String id, ConsumerRequest request) {
        requireAdmin();
        Consumer existing = consumerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found"));
        consumerRepository.findByMeterNumber(request.getMeterNumber()).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new IllegalArgumentException("Meter number already exists");
            }
        });
        existing.setName(request.getName());
        existing.setEmail(request.getEmail());
        existing.setPhone(request.getPhone());
        existing.setAddress(request.getAddress());
        existing.setMeterNumber(request.getMeterNumber());
        existing.setConnectionType(request.getConnectionType());
        existing.setUserId(StringUtils.hasText(request.getUserId()) ? request.getUserId() : null);
        return consumerRepository.save(existing);
    }

    @Transactional
    public void delete(String id) {
        requireAdmin();
        if (!consumerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Consumer not found");
        }
        consumerRepository.deleteById(id);
    }

    public Consumer findForCurrentUser() {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Admin users do not have a linked consumer profile");
        }
        return consumerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer profile not found"));
    }

    private void requireAdmin() {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }
    }

    private void assertConsumerAccess(Consumer consumer) {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        if (consumer.getUserId() == null || !consumer.getUserId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Forbidden");
        }
    }
}
