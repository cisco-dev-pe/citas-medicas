package com.clinica.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.clinica.entity.EstadoCita;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CitaResponse {

    private Long id;

    private Long pacienteId;

    private String nombrePaciente;

    private Long medicoId;

    private String nombreMedico;

    private LocalDate fecha;

    private LocalTime hora;

    private String motivo;

    private EstadoCita estado;

}