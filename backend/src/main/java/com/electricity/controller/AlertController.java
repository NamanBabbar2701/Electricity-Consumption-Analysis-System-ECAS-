package com.electricity.controller;

import com.electricity.dto.AlertDTO;
import com.electricity.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    @GetMapping("/{consumerId}")
    public ResponseEntity<List<AlertDTO>> list(@PathVariable String consumerId) {
        return ResponseEntity.ok(alertService.findForConsumer(consumerId));
    }

    @PutMapping("/{alertId}/read")
    public ResponseEntity<AlertDTO> markRead(@PathVariable String alertId) {
        return ResponseEntity.ok(alertService.markRead(alertId));
    }
}
