package com.electricity.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsDTO {

    private long totalConsumers;
    private long totalUnitsThisMonth;
    private BigDecimal totalRevenue;
    private long pendingBillsCount;
}
