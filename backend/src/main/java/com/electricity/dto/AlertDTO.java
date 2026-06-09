package com.electricity.dto;

import com.electricity.model.AlertType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertDTO {

    private String id;
    private String consumerId;
    private String consumerName;
    private String message;
    private AlertType type;
    private boolean read;
    private Instant createdAt;
}
