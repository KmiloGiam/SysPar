package com.SysPar.SysPar_Backend.separado;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SeparadoRepository extends JpaRepository<Separado, Long> {

	List<Separado> findByNombreCompradorContainingIgnoreCaseOrIdentificacionContainingIgnoreCase(
			String nombre, String identificacion);
}
