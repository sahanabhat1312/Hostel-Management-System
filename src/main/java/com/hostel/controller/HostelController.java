package com.hostel.controller;

import com.hostel.dto.HostelStudentDTO;
import com.hostel.service.HostelService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/hostel-students")
public class HostelController {

    private final HostelService hostelService;

    public HostelController(HostelService hostelService) {
        this.hostelService = hostelService;
    }

    @PostMapping
    public ResponseEntity<HostelStudentDTO> addStudent(@Valid @RequestBody HostelStudentDTO dto) {
        HostelStudentDTO created = hostelService.addStudent(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<HostelStudentDTO>> getAllStudents() {
        return ResponseEntity.ok(hostelService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<HostelStudentDTO> getStudentById(@PathVariable Integer id) {
        return ResponseEntity.ok(hostelService.getStudentById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HostelStudentDTO> updateStudent(
            @PathVariable Integer id,
            @Valid @RequestBody HostelStudentDTO dto) {
        return ResponseEntity.ok(hostelService.updateStudent(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Integer id) {
        hostelService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/pending-fees")
    public ResponseEntity<List<HostelStudentDTO>> getPendingFeesReport() {
        return ResponseEntity.ok(hostelService.getPendingFeesReport());
    }

    @GetMapping("/reports/room")
    public ResponseEntity<List<HostelStudentDTO>> getRoomReport(@RequestParam String roomNo) {
        return ResponseEntity.ok(hostelService.getRoomReport(roomNo));
    }

    @GetMapping("/reports/admissions")
    public ResponseEntity<List<HostelStudentDTO>> getAdmissionsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(hostelService.getAdmissionsReport(start, end));
    }
}