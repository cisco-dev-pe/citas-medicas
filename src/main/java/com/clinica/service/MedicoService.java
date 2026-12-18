package com.clinica.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.clinica.dto.MedicoRequest;
import com.clinica.dto.MedicoResponse;
import com.clinica.entity.Especialidad;
import com.clinica.entity.Medico;
import com.clinica.repository.EspecialidadRepository;
import com.clinica.repository.MedicoRepository;

import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class MedicoService {

    private final MedicoRepository medicoRepository;
    private final EspecialidadRepository especialidadRepository;

    @Transactional(readOnly = true)
    public List<MedicoResponse> listar() {
        return medicoRepository.findAll()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MedicoResponse buscarPorId(Long id) {
        return convertirAResponse(obtenerMedico(id));
    }

    public MedicoResponse registrar(MedicoRequest request) {
        if (medicoRepository.existsByCmp(request.getCmp())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un médico con ese CMP");
        }	
        if (medicoRepository.existsByCorreo(request.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un médico con ese correo");
        }

        Medico medico = new Medico();
        aplicarDatos(medico, request);
        return convertirAResponse(medicoRepository.save(medico));
    }

    public MedicoResponse actualizar(Long id, MedicoRequest request) {
        Medico medico = obtenerMedico(id);

        if (medicoRepository.existsByCmpAndIdNot(request.getCmp(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese CMP ya pertenece a otro médico");
        }
        if (medicoRepository.existsByCorreoAndIdNot(request.getCorreo(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya pertenece a otro médico");
        }

        aplicarDatos(medico, request);
        return convertirAResponse(medicoRepository.save(medico));
    }

    public void eliminar(Long id) {
        Medico medico = obtenerMedico(id);
        medico.setActivo(false);
        medicoRepository.save(medico);
    }

    public MedicoResponse activar(Long id) {
        Medico medico = obtenerMedico(id);
        medico.setActivo(true);
        return convertirAResponse(medicoRepository.save(medico));
    }

    private Medico obtenerMedico(Long id) {
        return medicoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Médico no encontrado"));
    }

    private void aplicarDatos(Medico medico, MedicoRequest request) {
        Especialidad especialidad = especialidadRepository.findById(request.getEspecialidadId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "La especialidad indicada no existe"));

        medico.setNombres(request.getNombres().trim());
        medico.setApellidos(request.getApellidos().trim());
        medico.setCmp(request.getCmp().trim());
        medico.setTelefono(request.getTelefono() == null ? null : request.getTelefono().trim());
        medico.setCorreo(request.getCorreo().trim().toLowerCase());
        medico.setActivo(request.getActivo() == null || request.getActivo());
        medico.setEspecialidad(especialidad);
    }

    private MedicoResponse convertirAResponse(Medico medico) {
        return new MedicoResponse(
            medico.getId(), medico.getNombres(), medico.getApellidos(), medico.getCmp(),
            medico.getTelefono(), medico.getCorreo(), medico.isActivo(),
            medico.getEspecialidad().getId(), medico.getEspecialidad().getNombre()
        );
    }
}
