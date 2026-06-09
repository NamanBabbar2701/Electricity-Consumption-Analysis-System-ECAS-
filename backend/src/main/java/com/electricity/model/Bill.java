package com.electricity.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bills")
@CompoundIndexes({
        @CompoundIndex(name = "bill_consumer_month_year", def = "{'consumerId': 1, 'month': 1, 'year': 1}", unique = true)
})
public class Bill {

    @Id
    private String id;

    @Field("consumerId")
    private String consumerId;

    @Field("meterNumber")
    private String meterNumber;

    @Field("month")
    private int month;

    @Field("year")
    private int year;

    @Field("unitsConsumed")
    private int unitsConsumed;

    @Field("ratePerUnit")
    private BigDecimal ratePerUnit;

    @Field("totalAmount")
    private BigDecimal totalAmount;

    @Field("taxAmount")
    private BigDecimal taxAmount;

    @Field("finalAmount")
    private BigDecimal finalAmount;

    @Field("dueDate")
    private LocalDate dueDate;

    @Field("status")
    private BillStatus status;

    @Field("generatedAt")
    private Instant generatedAt;

    @Field("paidAt")
    private Instant paidAt;
}
