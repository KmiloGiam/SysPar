package com.SysPar.SysPar_Backend.separado;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record AbonoRequest(
		@NotNull @DecimalMin(value = "0.0", inclusive = false) Double monto,
		String nota) {
}
