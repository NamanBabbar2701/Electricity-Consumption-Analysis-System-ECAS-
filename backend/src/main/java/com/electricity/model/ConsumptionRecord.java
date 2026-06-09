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

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "consumption_records")
@CompoundIndexes({
        @CompoundIndex(name = "consumer_month_year", def = "{'consumerId': 1, 'month': 1, 'year': 1}", unique = true)
})
public class ConsumptionRecord {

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

    @Field("previousReading")
    private int previousReading;

    @Field("currentReading")
    private int currentReading;

    @Field("recordedAt")
    private Instant recordedAt;

    @Field("recordedBy")
    private String recordedBy;
}
