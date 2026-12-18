package com.clinica.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MedicoRequest {

    @NotBlank(message = "Los nombres son obligatorios.")
    @Size(max = 60, message = "Los nombres no pueden superar 60 caracteres.")
    @Pattern(regexp = "^[\\p{L}\\p{M} ]*$", message = "Los nombres solo pueden contener letras y espacios.")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios.")
    @Size(max = 60, message = "Los apellidos no pueden superar 60 caracteres.")
    @Pattern(regexp = "^[\\p{L}\\p{M} ]*$", message = "Los apellidos solo pueden contener letras y espacios.")
    private String apellidos;

    @NotBlank(message = "El CMP es obligatorio.")
    @Pattern(regexp = "^[0-9]*$", message = "El CMP solo puede contener números.")
    @Size(min = 4, max = 6, message = "El CMP debe tener entre 4 y 6 dígitos.")
    private String cmp;

    @NotBlank(message = "El teléfono es obligatorio.")
    @Pattern(regexp = "^[0-9]*$", message = "El teléfono solo puede contener números.")
    @Size(min = 9, max = 9, message = "El teléfono debe tener exactamente 9 dígitos.")
    private String telefono;

    @NotBlank(message = "El correo es obligatorio.")
    @Size(max = 120, message = "El correo no puede superar 120 caracteres.")
    @Pattern(regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
             message = "Ingresa un correo electrónico válido, ej: doctor@correo.com")
    private String correo;

    private Boolean activo = true;

    @NotNull(message = "Debe seleccionar una especialidad.")
    private Long especialidadId;
}
