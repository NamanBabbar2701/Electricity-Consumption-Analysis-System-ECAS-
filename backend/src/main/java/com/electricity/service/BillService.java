package com.electricity.service;

import com.electricity.dto.BillDTO;
import com.electricity.exception.ResourceNotFoundException;
import com.electricity.model.Bill;
import com.electricity.model.BillStatus;
import com.electricity.model.ConsumptionRecord;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.repository.BillRepository;
import com.electricity.repository.ConsumptionRepository;
import com.electricity.repository.ConsumerRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BillService {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.18");

    private final BillRepository billRepository;
    private final ConsumptionRepository consumptionRepository;
    private final ConsumerRepository consumerRepository;
    private final AlertService alertService;

    @Transactional
    public BillDTO generateBill(String consumerId, int month, int year) {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Only administrators can generate bills");
        }

        Consumer consumer = consumerRepository.findById(consumerId)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found"));

        ConsumptionRecord consumption = consumptionRepository.findByConsumerIdAndMonthAndYear(consumerId, month, year)
                .orElseThrow(() -> new ResourceNotFoundException("Consumption record not found for given period"));

        billRepository.findByConsumerIdAndMonthAndYear(consumerId, month, year)
                .ifPresent(b -> {
                    throw new IllegalArgumentException("Bill already exists for this consumer and period");
                });

        int units = consumption.getUnitsConsumed();
        BigDecimal energyCharges = calculateSlabAmount(units);
        BigDecimal taxAmount = energyCharges.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal finalAmount = energyCharges.add(taxAmount).setScale(2, RoundingMode.HALF_UP);
        BigDecimal effectiveRate = units == 0
                ? BigDecimal.ZERO
                : energyCharges.divide(BigDecimal.valueOf(units), 4, RoundingMode.HALF_UP);

        LocalDate dueDate = LocalDate.of(year, month, 1).plusMonths(1).plusDays(14);

        Bill bill = Bill.builder()
                .consumerId(consumer.getId())
                .meterNumber(consumer.getMeterNumber())
                .month(month)
                .year(year)
                .unitsConsumed(units)
                .ratePerUnit(effectiveRate)
                .totalAmount(energyCharges.setScale(2, RoundingMode.HALF_UP))
                .taxAmount(taxAmount)
                .finalAmount(finalAmount)
                .dueDate(dueDate)
                .status(BillStatus.PENDING)
                .generatedAt(Instant.now())
                .paidAt(null)
                .build();

        Bill saved = billRepository.save(bill);
        alertService.createBillDueAlert(consumer.getId(), dueDate, saved.getFinalAmount());
        return toDto(saved, consumer.getName());
    }

    public List<BillDTO> findForConsumer(String consumerId) {
        assertConsumerAccess(consumerId);
        List<Bill> bills = billRepository.findByConsumerIdOrderByYearDescMonthDesc(consumerId);
        return bills.stream()
                .map(bill -> toDto(bill, resolveConsumerName(bill.getConsumerId())))
                .collect(Collectors.toList());
    }

    @Transactional
    public BillDTO markPaid(String billId) {
        AppUserDetails user = SecurityUtils.currentUser();
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));
        assertConsumerAccess(bill.getConsumerId());
        if (bill.getStatus() == BillStatus.PAID) {
            throw new IllegalArgumentException("Bill is already paid");
        }
        if (user.getRole() == Role.CONSUMER && bill.getStatus() != BillStatus.PENDING && bill.getStatus() != BillStatus.OVERDUE) {
            throw new IllegalArgumentException("Only pending or overdue bills can be marked paid");
        }
        bill.setStatus(BillStatus.PAID);
        bill.setPaidAt(Instant.now());
        Bill saved = billRepository.save(bill);
        return toDto(saved, resolveConsumerName(saved.getConsumerId()));
    }

    public List<BillDTO> overdueBills() {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }
        refreshOverdueStatus();
        return billRepository.findAll().stream()
                .filter(b -> b.getStatus() == BillStatus.OVERDUE)
                .map(b -> toDto(b, resolveConsumerName(b.getConsumerId())))
                .collect(Collectors.toList());
    }

    @Transactional
    public void refreshOverdueStatus() {
        LocalDate today = LocalDate.now();
        List<Bill> pendingPastDue = billRepository.findByStatusAndDueDateBefore(BillStatus.PENDING, today);
        for (Bill bill : pendingPastDue) {
            bill.setStatus(BillStatus.OVERDUE);
            billRepository.save(bill);
            alertService.createOverdueAlert(bill.getConsumerId(), bill.getId(), bill.getFinalAmount());
        }
    }

    public List<BillDTO> findAllBillsForAdmin() {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }
        refreshOverdueStatus();
        return billRepository.findAll().stream()
                .sorted((a, b) -> {
                    int y = Integer.compare(b.getYear(), a.getYear());
                    if (y != 0) {
                        return y;
                    }
                    return Integer.compare(b.getMonth(), a.getMonth());
                })
                .map(bill -> toDto(bill, resolveConsumerName(bill.getConsumerId())))
                .collect(Collectors.toList());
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

    private String resolveConsumerName(String consumerId) {
        return consumerRepository.findById(consumerId)
                .map(Consumer::getName)
                .orElse("Unknown");
    }

    private BillDTO toDto(Bill bill, String consumerName) {
        return BillDTO.builder()
                .id(bill.getId())
                .consumerId(bill.getConsumerId())
                .consumerName(consumerName)
                .meterNumber(bill.getMeterNumber())
                .month(bill.getMonth())
                .year(bill.getYear())
                .unitsConsumed(bill.getUnitsConsumed())
                .ratePerUnit(bill.getRatePerUnit())
                .totalAmount(bill.getTotalAmount())
                .taxAmount(bill.getTaxAmount())
                .finalAmount(bill.getFinalAmount())
                .dueDate(bill.getDueDate())
                .status(bill.getStatus())
                .generatedAt(bill.getGeneratedAt())
                .paidAt(bill.getPaidAt())
                .build();
    }

    /**
     * Progressive slab tariff:
     * 0-100 units at ₹3.50, 101-200 at ₹5.00, 201-500 at ₹7.00, above 500 at ₹9.00.
     */
    public BigDecimal calculateSlabAmount(int units) {
        if (units <= 0) {
            return BigDecimal.ZERO;
        }
        int remaining = units;
        BigDecimal amount = BigDecimal.ZERO;

        int first = Math.min(remaining, 100);
        amount = amount.add(BigDecimal.valueOf(first).multiply(new BigDecimal("3.50")));
        remaining -= first;

        if (remaining <= 0) {
            return amount;
        }
        int second = Math.min(remaining, 100);
        amount = amount.add(BigDecimal.valueOf(second).multiply(new BigDecimal("5.00")));
        remaining -= second;

        if (remaining <= 0) {
            return amount;
        }
        int third = Math.min(remaining, 300);
        amount = amount.add(BigDecimal.valueOf(third).multiply(new BigDecimal("7.00")));
        remaining -= third;

        if (remaining > 0) {
            amount = amount.add(BigDecimal.valueOf(remaining).multiply(new BigDecimal("9.00")));
        }
        return amount;
    }
}
