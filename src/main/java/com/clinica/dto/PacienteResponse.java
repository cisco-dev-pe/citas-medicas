package com.clinica.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PacienteResponse {

    private Long id;

    private String nombres;

    private String apellidos;

    private int edad;

    private LocalDate fechaNacimiento;

    private String numero;

    private String direccion;

}	