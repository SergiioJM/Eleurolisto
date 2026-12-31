# Datos verificados (30-dic-2026) · «¿X o la bolsa?» #9 · tu coche nuevo

| Dato | Valor | Fuente |
|---|---|---|
| Gasto medio en un coche nuevo en España, 2026 | **27.320 €** | Observatorio Cetelem 2026, vía Faconauto (27-abr-2026) y OKDiario (3-may-2026) |
| Tabla de Hacienda para 2027 (Orden HAC/1394/2026, BOE del 29-dic-2026; mismos porcentajes que en 2026) | hasta 1 año 100 % · más de 1: 84 % · más de 2: 67 % · más de 3: 56 % · más de 4 y hasta 5: **47 %** · más de 5: 39 % | Roams (29-dic-2026), Autonoción (29-dic-2026: «en 2027 no cambia») y RACE |
| Tipo medio de la última subasta de bonos del Estado (10-dic-2026) | **3,091 %** (marginal 3,147 %) | Tesoro Público. Ojo: el Tesoro lo clasifica como «5 años», pero vence el 30-3-2029 → NO escribir «bono a 5 años»; es una hipótesis: ese tipo mantenido 5 años |

## Cuentas (hechas con Python)
- Cumple 1: 27.320 → 22.949 € (−4.371) · Cumple 2: 18.304 € (−4.644) · Cumple 3: 15.299 € (−3.005) · Cumple 4: **12.840 €** (−2.459), que es lo que vale hasta cumplir 5.
- Total perdido en 5 años: **14.480 €** → 14.480 / 1.826 días = 7,93 € → **≈ 8 € al día** (241 € al mes).
- 27.320 € al 3,091 % anual, 5 años, reinvirtiendo intereses: **31.812 €** antes de impuestos (≈ 30.960 € tras el 19 %).
- Diferencia a los 5 años: 31.812 − 12.840 = 18.972 €.
- Contraste con el mercado: las estimaciones del sector dan un valor del 38–48 % a los 5 años (Dealcar, may-2026), o sea, la tabla de Hacienda no exagera la caída.

## Matices obligatorios
- Es la tabla que Hacienda usa para los impuestos de los usados: en el mercado puede valer más o menos → «CÁLCULO APROXIMADO» en pantalla (pequeño, ≥ 34 px) y en el texto.
- El 3,09 % es «antes de impuestos» y «si se mantuviera» → en pantalla «AL 3,09 % ANUAL · ANTES DE IMPUESTOS».
- El segunda mano ahorra la bajada, pero trae menos garantía y más taller (en el texto).

## Fuentes
- https://www.faconauto.com/noticias-automocion/el-coche-nuevo-ya-roza-el-equivalente-a-un-ano-de-salario-medio-bruto/
- https://okdiario.com/motor/precio-coche-nuevo-dispara-coste-roza-salario-medio-espana-16712279
- https://roams.es/actualidad/finanzas/hacienda-actualiza-valor-coches-motos-usados-2027-calcula-impuesto/
- https://www.autonocion.com/volkswagen-id-up/
- https://www.race.es/cuanto-se-devalua-un-coche
- https://www.tesoro.es/deuda-publica/subastas/resultado-ultimas-subastas/bonos-del-estado
- https://dealcar.io/blog/depreciacion-coche-cuanto-pierde-valor
