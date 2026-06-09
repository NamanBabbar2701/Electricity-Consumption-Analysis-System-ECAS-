package com.electricity.dto;

import com.electricity.model.BillStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillDTO {

    private String id;
    private String consumerId;
    private String consumerName;
    private String meterNumber;
    private int month;
    private int year;
    private int unitsConsumed;
    private BigDecimal ratePerUnit;
    private BigDecimal totalAmount;
    private BigDecimal taxAmount;
    private BigDecimal finalAmount;
    private LocalDate dueDate;
    private BillStatus status;
    private Instant generatedAt;
    private Instant paidAt;
}
