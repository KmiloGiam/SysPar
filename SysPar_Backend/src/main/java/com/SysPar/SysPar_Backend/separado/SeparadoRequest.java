package com.SysPar.SysPar_Backend.separado;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SeparadoRequest(
		@NotNull Long productoId,
		@NotBlank String nombreComprador,
		@NotNull TipoIdentificacion tipoIdentificacion,
		@NotBlank String identificacion,
		@NotBlank String direccion,
		@NotBlank String telefono,
		String caracteristicas,
		@NotNull @DecimalMin("0.0") Double abono) {
}
