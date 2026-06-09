package com.electricity.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ConsumptionDTO {

    @NotBlank(message = "Consumer ID is required")
    private String consumerId;

    @NotNull
    @Min(1)
    @Max(12)
    private Integer month;

    @NotNull
    @Min(2000)
    @Max(2100)
    private Integer year;

    @NotNull
    @Min(0)
    private Integer previousReading;

    @NotNull
    @Min(0)
    private Integer currentReading;
}
