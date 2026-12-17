package com.clinica.dto;

public record MedicoResponse(
	    Long id,
	    String nombres,
	    String apellidos,
	    String cmp,
	    String telefono,
	    String correo,
	    boolean activo,
	    Long especialidadId,
	    String especialidad
	) {
	}
