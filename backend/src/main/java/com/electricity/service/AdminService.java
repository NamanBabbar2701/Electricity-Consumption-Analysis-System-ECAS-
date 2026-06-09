package com.electricity.service;

import com.electricity.dto.AdminStatsDTO;
import com.electricity.model.Bill;
import com.electricity.model.BillStatus;
import com.electricity.model.ConsumptionRecord;
import com.electricity.model.Role;
import com.electricity.repository.BillRepository;
import com.electricity.repository.ConsumerRepository;
import com.electricity.repository.ConsumptionRepository;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ConsumerRepository consumerRepository;
    private final ConsumptionRepository consumptionRepository;
    private final BillRepository billRepository;

    public AdminStatsDTO getStats() {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }
        long totalConsumers = consumerRepository.count();
        LocalDate today = LocalDate.now();
        List<ConsumptionRecord> monthRecords = consumptionRepository.findByYearAndMonth(today.getYear(), today.getMonthValue());
        long totalUnitsThisMonth = monthRecords.stream().mapToLong(ConsumptionRecord::getUnitsConsumed).sum();

        BigDecimal revenue = billRepository.findAll().stream()
                .filter(b -> b.getStatus() == BillStatus.PAID)
                .map(Bill::getFinalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingBills = billRepository.countByStatus(BillStatus.PENDING);

        return AdminStatsDTO.builder()
                .totalConsumers(totalConsumers)
                .totalUnitsThisMonth(totalUnitsThisMonth)
                .totalRevenue(revenue)
                .pendingBillsCount(pendingBills)
                .build();
    }
}
