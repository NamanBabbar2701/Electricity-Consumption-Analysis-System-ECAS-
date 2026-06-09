package com.electricity.controller;

import com.electricity.dto.AdminStatsDTO;
import com.electricity.dto.AlertDTO;
import com.electricity.service.AdminService;
import com.electricity.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final AlertService alertService;

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDTO> stats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/alerts/unread")
    public ResponseEntity<List<AlertDTO>> unreadAlerts() {
        return ResponseEntity.ok(alertService.unreadForCurrentUser());
    }
}
