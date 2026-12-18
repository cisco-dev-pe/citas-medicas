package com.clinica.dto;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PacienteRequest {

    @NotBlank(message = "Los nombres son obligatorios.")
    @Size(max = 100, message = "Los nombres no pueden superar 100 caracteres.")
    @Pattern(regexp = "^[\\p{L}\\p{M} ]*$", message = "Los nombres solo pueden contener letras y espacios.")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios.")
    @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres.")
    @Pattern(regexp = "^[\\p{L}\\p{M} ]*$", message = "Los apellidos solo pueden contener letras y espacios.")
    private String apellidos;

    @NotNull(message = "La edad es obligatoria.")
    @Min(value = 0, message = "La edad no puede ser negativa.")
    @Max(value = 130, message = "La edad no es válida.")
    private Integer edad;

    @NotNull(message = "La fecha de nacimiento es obligatoria.")
    @PastOrPresent(message = "La fecha de nacimiento no puede ser futura.")
    private LocalDate fechaNacimiento;

    @NotBlank(message = "El teléfono es obligatorio.")
    @Pattern(regexp = "^[0-9]*$", message = "El teléfono solo puede contener números.")
    @Size(min = 9, max = 9, message = "El teléfono debe tener exactamente 9 dígitos.")
    private String numero;

    @NotBlank(message = "La dirección es obligatoria.")
    @Size(max = 200, message = "La dirección no puede superar 200 caracteres.")
    @Pattern(regexp = "^[\\p{L}\\p{M}0-9 .,#°º/-]*$", message = "La dirección solo admite letras, números y . , # - /")
    private String direccion;

    @JsonIgnore
    @AssertTrue(message = "La fecha de nacimiento no puede ser anterior a 1900.")
    public boolean isFechaNacimientoPosteriorA1900() {
        return fechaNacimiento == null || !fechaNacimiento.isBefore(LocalDate.of(1900, 1, 1));
    }
}
