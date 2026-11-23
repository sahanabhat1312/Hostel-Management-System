package com.hostel.service;

import com.hostel.dto.HostelStudentDTO;
import com.hostel.entity.HostelStudent;
import com.hostel.repository.HostelRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HostelServiceImpl implements HostelService {

    private final HostelRepository hostelRepository;

    public HostelServiceImpl(HostelRepository hostelRepository) {
        this.hostelRepository = hostelRepository;
    }

    @Override
    public HostelStudentDTO addStudent(HostelStudentDTO dto) {
        validateFees(dto.getTotalFees(), dto.getFeesPaid());
        HostelStudent entity = mapToEntity(dto, new HostelStudent());
        HostelStudent saved = hostelRepository.save(entity);
        return mapToDTO(saved, dto.getTotalFees());
    }

    @Override
    public List<HostelStudentDTO> getAllStudents() {
        return hostelRepository.findAll().stream()
                .map(s -> mapToDTO(s, s.getFeesPaid().add(s.getPendingFees())))
                .collect(Collectors.toList());
    }

    @Override
    public HostelStudentDTO getStudentById(Integer id) {
        HostelStudent student = hostelRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Hostel student not found with ID: " + id));
        return mapToDTO(student, student.getFeesPaid().add(student.getPendingFees()));
    }

    @Override
    public HostelStudentDTO updateStudent(Integer id, HostelStudentDTO dto) {
        validateFees(dto.getTotalFees(), dto.getFeesPaid());
        HostelStudent existing = hostelRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Hostel student not found with ID: " + id));
        HostelStudent updated = hostelRepository.save(mapToEntity(dto, existing));
        return mapToDTO(updated, dto.getTotalFees());
    }

    @Override
    public void deleteStudent(Integer id) {
        if (!hostelRepository.existsById(id)) {
            throw new EntityNotFoundException("Hostel student not found with ID: " + id);
        }
        hostelRepository.deleteById(id);
    }

    @Override
    public List<HostelStudentDTO> getPendingFeesReport() {
        return hostelRepository.findByPendingFeesGreaterThan(BigDecimal.ZERO).stream()
                .map(s -> mapToDTO(s, s.getFeesPaid().add(s.getPendingFees())))
                .collect(Collectors.toList());
    }

    @Override
    public List<HostelStudentDTO> getRoomReport(String roomNo) {
        if (roomNo == null || roomNo.trim().isEmpty()) {
            throw new IllegalArgumentException("Room number is required");
        }
        return hostelRepository.findByRoomNumber(roomNo.trim()).stream()
                .map(s -> mapToDTO(s, s.getFeesPaid().add(s.getPendingFees())))
                .collect(Collectors.toList());
    }

    @Override
    public List<HostelStudentDTO> getAdmissionsReport(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Both start and end dates are required");
        }
        if (start.isAfter(end)) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }
        return hostelRepository.findByAdmissionDateBetween(start, end).stream()
                .map(s -> mapToDTO(s, s.getFeesPaid().add(s.getPendingFees())))
                .collect(Collectors.toList());
    }

    private void validateFees(BigDecimal totalFees, BigDecimal feesPaid) {
        if (totalFees.compareTo(BigDecimal.ZERO) < 0 || feesPaid.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Fees cannot be negative");
        }
        if (feesPaid.compareTo(totalFees) > 0) {
            throw new IllegalArgumentException("Fees paid cannot exceed total fees");
        }
    }

    private HostelStudent mapToEntity(HostelStudentDTO dto, HostelStudent entity) {
        entity.setStudentName(dto.getStudentName().trim());
        entity.setRoomNumber(dto.getRoomNumber().trim());
        entity.setAdmissionDate(dto.getAdmissionDate());
        entity.setFeesPaid(dto.getFeesPaid());
        BigDecimal pending = dto.getTotalFees().subtract(dto.getFeesPaid());
        entity.setPendingFees(pending);
        return entity;
    }

    private HostelStudentDTO mapToDTO(HostelStudent entity, BigDecimal totalFees) {
        HostelStudentDTO dto = new HostelStudentDTO();
        dto.setStudentId(entity.getStudentId());
        dto.setStudentName(entity.getStudentName());
        dto.setRoomNumber(entity.getRoomNumber());
        dto.setAdmissionDate(entity.getAdmissionDate());
        dto.setTotalFees(totalFees);
        dto.setFeesPaid(entity.getFeesPaid());
        dto.setPendingFees(entity.getPendingFees());
        return dto;
    }
}