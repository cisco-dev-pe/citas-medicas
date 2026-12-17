package com.clinica.service;

import com.clinica.entity.Usuario;
import org.springframework.security.core.context.SecurityContextHolder;
import com.clinica.repository.UsuarioRepository;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.clinica.dto.CitaRequest;
import com.clinica.dto.CitaResponse;
import com.clinica.entity.Citas;
import com.clinica.entity.EstadoCita;
import com.clinica.entity.Medico;
import com.clinica.entity.Paciente;
import com.clinica.repository.CitasRepository;
import com.clinica.repository.MedicoRepository;
import com.clinica.repository.PacienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CitaService {

	private final CitasRepository citasRepository;
	private final PacienteRepository pacienteRepository;
	private final MedicoRepository medicoRepository;
	private final UsuarioRepository usuarioRepository;
    

    // LISTAR TODAS LAS CITAS
    @Transactional(readOnly = true)
    public List<CitaResponse> listarCitas() {

        return citasRepository.findAll()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    // BUSCAR CITA POR ID
    @Transactional
    public CitaResponse buscarCitaPorId(Long id) {

        Citas cita = obtenerCita(id);

        var autenticacion = SecurityContextHolder
                .getContext()
                .getAuthentication();

        boolean esAdmin = autenticacion.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!esAdmin) {

            Paciente paciente = obtenerPacienteAutenticado();

            if (!cita.getPaciente().getId().equals(paciente.getId())) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "No tienes permiso para consultar esta cita");
            }
        }

        return convertirAResponse(cita);
    }

    // REGISTRAR CITA
    public CitaResponse registrarCita(CitaRequest request) {

        var autenticacion = SecurityContextHolder
                .getContext()
                .getAuthentication();

        boolean esAdmin = autenticacion.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Paciente paciente;

        if (esAdmin) {
            // ADMIN puede registrar citas para cualquier paciente
            paciente = obtenerPaciente(request.getPacienteId());
        } else {
            // USER solamente puede registrar citas para sí mismo
            paciente = obtenerPacienteAutenticado();
        }

        Medico medico = obtenerMedico(request.getMedicoId());

        validarHorario(medico.getId(), request, null);

        Citas cita = new Citas();

        cita.setPaciente(paciente);
        cita.setMedico(medico);
        cita.setFecha(request.getFecha());
        cita.setHora(request.getHora());
        cita.setMotivo(request.getMotivo());
        cita.setEstado(EstadoCita.PENDIENTE);

        Citas citaGuardada = citasRepository.save(cita);

        return convertirAResponse(citaGuardada);
    }

    // ACTUALIZAR CITA
    public CitaResponse actualizarCita(Long id, CitaRequest request) {

        Citas cita = obtenerCita(id);
        
        var autenticacion = SecurityContextHolder
                .getContext()
                .getAuthentication();

        boolean esAdmin = autenticacion.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!esAdmin) {

            Paciente paciente = obtenerPacienteAutenticado();

            if (!cita.getPaciente().getId().equals(paciente.getId())) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "No tienes permiso para modificar esta cita");
            }
        }

        if (cita.getEstado() == EstadoCita.CANCELADA
                || cita.getEstado() == EstadoCita.ATENDIDA) {

            throw new RuntimeException(
                    "No se puede modificar una cita cancelada o atendida");
        }

        Paciente paciente;

        if (esAdmin) {
            // ADMIN puede cambiar el paciente de la cita
            paciente = obtenerPaciente(request.getPacienteId());
        } else {
            // USER conserva su propio paciente asociado
            paciente = obtenerPacienteAutenticado();
        }
        
        Medico medico = obtenerMedico(request.getMedicoId());

        validarHorario(medico.getId(), request, id);

        cita.setPaciente(paciente);
        cita.setMedico(medico);
        cita.setFecha(request.getFecha());
        cita.setHora(request.getHora());
        cita.setMotivo(request.getMotivo());

        Citas citaActualizada = citasRepository.save(cita);

        return convertirAResponse(citaActualizada);
    }

    // CANCELAR CITA
    public void cancelarCita(Long id) {

        Citas cita = obtenerCita(id);

        var autenticacion = SecurityContextHolder
                .getContext()
                .getAuthentication();

        boolean esAdmin = autenticacion.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!esAdmin) {

            Paciente paciente = obtenerPacienteAutenticado();

            if (!cita.getPaciente().getId().equals(paciente.getId())) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "No tienes permiso para cancelar esta cita");
            }
        }

        if (cita.getEstado() == EstadoCita.ATENDIDA) {
            throw new RuntimeException(
                    "No se puede cancelar una cita que ya fue atendida");
        }

        cita.setEstado(EstadoCita.CANCELADA);

        citasRepository.save(cita);
    }

    // LISTAR CITAS POR PACIENTE
    @Transactional(readOnly = true)
    public List<CitaResponse> listarPorPaciente(Long pacienteId) {

        var autenticacion = SecurityContextHolder
                .getContext()
                .getAuthentication();

        boolean esAdmin = autenticacion.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Paciente paciente;

        if (esAdmin) {
            // ADMIN puede consultar las citas de cualquier paciente
            paciente = obtenerPaciente(pacienteId);
        } else {
            // USER solamente puede consultar sus propias citas
            paciente = obtenerPacienteAutenticado();

            if (!paciente.getId().equals(pacienteId)) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "No tienes permiso para consultar las citas de este paciente");
            }
        }

        return citasRepository.findByPacienteId(paciente.getId())
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }
    // LISTAR CITAS POR MEDICO
    @Transactional(readOnly = true)
    public List<CitaResponse> listarPorMedico(Long medicoId) {

        obtenerMedico(medicoId);

        return citasRepository.findByMedicoId(medicoId)
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    // VALIDAR DISPONIBILIDAD DEL MEDICO
    private void validarHorario(Long medicoId, CitaRequest request, Long citaId) {

        boolean ocupado;

        if (citaId == null) {

            ocupado = citasRepository
                    .existsByMedicoIdAndFechaAndHoraAndEstadoNot(
                            medicoId,
                            request.getFecha(),
                            request.getHora(),
                            EstadoCita.CANCELADA
                    );

        } else {

            ocupado = citasRepository
                    .existsByMedicoIdAndFechaAndHoraAndEstadoNotAndIdNot(
                            medicoId,
                            request.getFecha(),
                            request.getHora(),
                            EstadoCita.CANCELADA,
                            citaId
                    );
        }

        if (ocupado) {

            throw new RuntimeException(
                    "El médico ya tiene una cita en ese horario");
        }
    }

    // OBTENER CITA
    private Citas obtenerCita(Long id) {

        return citasRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró la cita con ID: " + id));
    }

    // OBTENER PACIENTE
    private Paciente obtenerPaciente(Long id) {

        return pacienteRepository.findById(id)
                .filter(Paciente::getActivo)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el paciente activo con ID: " + id));
    }

    // OBTENER MEDICO
    private Medico obtenerMedico(Long id) {

        return medicoRepository.findById(id)
                .filter(Medico::isActivo)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el médico activo con ID: " + id));
    }

    // CONVERTIR ENTIDAD A RESPONSE
    private CitaResponse convertirAResponse(Citas cita) {

        return new CitaResponse(
                cita.getId(),
                cita.getPaciente().getId(),
                cita.getPaciente().getNombres() + " "
                        + cita.getPaciente().getApellidos(),
                cita.getMedico().getId(),
                cita.getMedico().getNombres() + " "
                        + cita.getMedico().getApellidos(),
                cita.getFecha(),
                cita.getHora(),
                cita.getMotivo(),
                cita.getEstado()
        );
    }
    
 // OBTENER PACIENTE DEL USUARIO AUTENTICADO
    private Paciente obtenerPacienteAutenticado() {

        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el usuario autenticado"));

        if (usuario.getPaciente() == null) {
            throw new RuntimeException(
                    "El usuario no tiene un paciente asociado");
        }

        return usuario.getPaciente();
    }
}