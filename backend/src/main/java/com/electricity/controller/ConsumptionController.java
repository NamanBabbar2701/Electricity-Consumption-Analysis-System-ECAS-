package com.electricity.controller;

import com.electricity.dto.ConnectionTypeSliceDTO;
import com.electricity.dto.ConsumptionDTO;
import com.electricity.dto.MonthlySummaryDTO;
import com.electricity.dto.TopConsumerDTO;
import com.electricity.model.ConsumptionRecord;
import com.electricity.service.ConsumptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/consumption")
@RequiredArgsConstructor
public class ConsumptionController {

    private final ConsumptionService consumptionService;

    @PostMapping
    public ResponseEntity<ConsumptionRecord> create(@Valid @RequestBody ConsumptionDTO dto) {
        ConsumptionRecord saved = consumptionService.addReading(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/{consumerId}")
    public ResponseEntity<List<ConsumptionRecord>> list(@PathVariable String consumerId) {
        return ResponseEntity.ok(consumptionService.findByConsumer(consumerId));
    }

    @GetMapping("/monthly-summary")
    public ResponseEntity<List<MonthlySummaryDTO>> monthlySummary(
            @RequestParam(required = false) Integer months,
            @RequestParam(required = false) String consumerId
    ) {
        return ResponseEntity.ok(consumptionService.monthlySummary(months, consumerId));
    }

    @GetMapping("/connection-distribution")
    public ResponseEntity<List<ConnectionTypeSliceDTO>> connectionDistribution(
            @RequestParam(required = false) Integer fromYear,
            @RequestParam(required = false) Integer fromMonth,
            @RequestParam(required = false) Integer toYear,
            @RequestParam(required = false) Integer toMonth
    ) {
        return ResponseEntity.ok(consumptionService.connectionTypeDistribution(fromYear, fromMonth, toYear, toMonth));
    }

    @GetMapping("/top-consumers")
    public ResponseEntity<List<TopConsumerDTO>> topConsumers() {
        return ResponseEntity.ok(consumptionService.topConsumers());
    }
}
