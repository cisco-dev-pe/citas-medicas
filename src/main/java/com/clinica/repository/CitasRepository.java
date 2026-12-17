package com.clinica.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.clinica.entity.Citas;
import com.clinica.entity.EstadoCita;

public interface CitasRepository extends JpaRepository<Citas, Long> {

    // Buscar citas de un paciente
    List<Citas> findByPacienteId(Long pacienteId);

    // Buscar citas de un médico
    List<Citas> findByMedicoId(Long medicoId);

    // Buscar citas por fecha
    List<Citas> findByFecha(LocalDate fecha);

    boolean existsByMedicoIdAndFechaAndHoraAndEstadoNot(
            Long medicoId,
            LocalDate fecha,
            LocalTime hora,
            EstadoCita estado
    );

    boolean existsByMedicoIdAndFechaAndHoraAndEstadoNotAndIdNot(
            Long medicoId,
            LocalDate fecha,
            LocalTime hora,
            EstadoCita estado,
            Long id
    );
}