package com.electricity.dto;

import com.electricity.model.ConnectionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopConsumerDTO {

    private String consumerId;
    private String name;
    private String meterNumber;
    private ConnectionType connectionType;
    private long totalUnits;
}
