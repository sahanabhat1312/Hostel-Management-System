package com.hostel.service;

import com.hostel.dto.HostelStudentDTO;
import java.time.LocalDate;
import java.util.List;

public interface HostelService {
    HostelStudentDTO addStudent(HostelStudentDTO dto);
    List<HostelStudentDTO> getAllStudents();
    HostelStudentDTO getStudentById(Integer id);
    HostelStudentDTO updateStudent(Integer id, HostelStudentDTO dto);
    void deleteStudent(Integer id);

    // Report Operations
    List<HostelStudentDTO> getPendingFeesReport();
    List<HostelStudentDTO> getRoomReport(String roomNo);
    List<HostelStudentDTO> getAdmissionsReport(LocalDate start, LocalDate end);
}