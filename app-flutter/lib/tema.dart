/// Modo claro u oscuro, color del plantel e iluminación de día o de noche.
/// Los mismos valores que Tema.kt y Campus.kt de KMP.
library;

import 'package:flutter/material.dart';
import 'package:latlong2/latlong.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Planteles disponibles en la app y su color de referencia. La carpeta reúne
/// el modelo 3D, el plano y la georreferencia. Los planteles sin croquis podrán
/// usar una carpeta nula. El radio orienta el mensaje de ubicación.
enum Unidad {
  escom('ESCOM', Color(0xFF006699), 'escom', LatLng(19.504703, -99.146719), 250);

  const Unidad(this.nombre, this.color, this.carpeta, this.centro, this.radio);
  final String nombre;
  final Color color;
  final String? carpeta;
  final LatLng centro;
  final double radio;

  String get titulo => 'la $nombre (IPN)';
}

/// Iluminación del campus en 2D y 3D. Por defecto sigue la hora del teléfono; también se fija a mano.
enum Iluminacion {
  automatica('Según la hora'),
  dia('Día'),
  noche('Noche');

  const Iluminacion(this.nombre);
  final String nombre;
}

/// De noche entre las 19:00 y las 6:59.
bool esDeNoche(int hora) => hora < 7 || hora >= 19;

/// Colores de la app a partir del color de la unidad. En claro se usa el color tal cual;
/// en oscuro, una versión más clara sobre fondos oscuros para que se lea bien.
ColorScheme esquemaDeColor(Unidad unidad, {required bool oscuro}) {
  final c = unidad.color;
  Color mezcla(Color otro, double t) => Color.lerp(c, otro, t)!;
  final base = ColorScheme.fromSeed(seedColor: c, brightness: oscuro ? Brightness.dark : Brightness.light);
  return oscuro
      ? base.copyWith(
          primary: mezcla(Colors.white, 0.35),
          onPrimary: Colors.black,
          primaryContainer: mezcla(Colors.black, 0.55),
          onPrimaryContainer: mezcla(Colors.white, 0.8),
          secondaryContainer: mezcla(Colors.black, 0.65),
          onSecondaryContainer: mezcla(Colors.white, 0.85),
        )
      : base.copyWith(
          primary: c,
          onPrimary: Colors.white,
          primaryContainer: mezcla(Colors.white, 0.82),
          onPrimaryContainer: mezcla(Colors.black, 0.55),
          secondaryContainer: mezcla(Colors.white, 0.75),
          onSecondaryContainer: mezcla(Colors.black, 0.6),
        );
}

/// Lo que elige el usuario en «Tema ▾». La app entera se vuelve a dibujar cuando cambia.
class AjustesTema {
  const AjustesTema({
    required this.oscuro,
    this.unidad = Unidad.escom,
    this.iluminacion = Iluminacion.automatica,
    this.sede = Unidad.escom,
    this.desarrollador = false,
    this.marca = true,
  });

  final bool oscuro;
  final Unidad unidad;
  final Iluminacion iluminacion;

  /// La unidad cuyo campus se ve; puede ser otra que la del color (se pregunta al cambiar de unidad).
  final Unidad sede;

  /// Ajustes: el modo desarrollador permite quitar la marca de agua; fuera de él, siempre se ve.
  final bool desarrollador;
  final bool marca;
  bool get conMarca => !desarrollador || marca;

  AjustesTema copyWith({
    bool? oscuro,
    Unidad? unidad,
    Iluminacion? iluminacion,
    Unidad? sede,
    bool? desarrollador,
    bool? marca,
  }) => AjustesTema(
    oscuro: oscuro ?? this.oscuro,
    unidad: unidad ?? this.unidad,
    iluminacion: iluminacion ?? this.iluminacion,
    sede: sede ?? this.sede,
    desarrollador: desarrollador ?? this.desarrollador,
    marca: marca ?? this.marca,
  );
}

/// Lo que se eligió en «Tema ▾». Antes de abrir la app se carga con [cargarAjustesTema].
final ajustesTema = ValueNotifier(const AjustesTema(oscuro: false));

/// Lee lo último que se eligió (la primera vez, claro u oscuro como el teléfono)
/// y, desde entonces, guarda cada cambio: al volver a abrir la app sigue igual. Igual que Preferencias.kt.
Future<void> cargarAjustesTema() async {
  final p = await SharedPreferences.getInstance();
  T elegido<T extends Enum>(List<T> valores, String clave, T omision) =>
      valores.where((v) => v.name == p.getString(clave)).firstOrNull ?? omision;
  ajustesTema.value = AjustesTema(
    oscuro: p.getBool('oscuro') ?? WidgetsBinding.instance.platformDispatcher.platformBrightness == Brightness.dark,
    unidad: elegido(Unidad.values, 'unidad', Unidad.escom),
    iluminacion: elegido(Iluminacion.values, 'iluminacion', Iluminacion.automatica),
    sede: elegido(Unidad.values, 'sede', Unidad.escom),
    desarrollador: p.getBool('desarrollador') ?? false,
    marca: p.getBool('marca') ?? true,
  );
  ajustesTema.addListener(() {
    final a = ajustesTema.value;
    p.setBool('oscuro', a.oscuro);
    p.setString('unidad', a.unidad.name);
    p.setString('iluminacion', a.iluminacion.name);
    p.setString('sede', a.sede.name);
    p.setBool('desarrollador', a.desarrollador);
    p.setBool('marca', a.marca);
  });
}

/// Elemento del menú «Tema ▾»: un valor que se aplica al elegirlo.
typedef OpcionTema = AjustesTema Function(AjustesTema);

/// Botón «Tema ▾»: modo claro u oscuro, color de una unidad y día o noche en el campus.
class MenuTema extends StatelessWidget {
  const MenuTema({super.key});

  @override
  Widget build(BuildContext context) {
    final a = ajustesTema.value;
    String marca(bool si) => si ? '✓  ' : '     ';
    return PopupMenuButton<OpcionTema>(
      position: PopupMenuPosition.under,
      onSelected: (cambio) => ajustesTema.value = cambio(ajustesTema.value),
      itemBuilder: (context) => [
        PopupMenuItem(value: (a) => a.copyWith(oscuro: false), child: Text('${marca(!a.oscuro)}Claro')),
        PopupMenuItem(value: (a) => a.copyWith(oscuro: true), child: Text('${marca(a.oscuro)}Oscuro')),
        if (Unidad.values.length > 1) ...[
          const PopupMenuDivider(),
          for (final u in Unidad.values)
            PopupMenuItem(
              value: (a) => a.copyWith(unidad: u),
              child: Row(
                children: [
                  CircleAvatar(radius: 8, backgroundColor: u.color),
                  const SizedBox(width: 12),
                  Text('${marca(u == a.unidad)}${u.nombre}'),
                ],
              ),
            ),
        ],
        const PopupMenuDivider(),
        for (final i in Iluminacion.values)
          PopupMenuItem(
            value: (a) => a.copyWith(iluminacion: i),
            child: Text('${marca(i == a.iluminacion)}${i.nombre}'),
          ),
      ],
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Text('Tema ▾', style: TextStyle(color: Theme.of(context).colorScheme.primary)),
      ),
    );
  }
}

/// «⚙ Ajustes»: activar el modo desarrollador y, ya dentro de él, quitar la marca de agua
/// «copyright @gabrielhuav» por completo: del plano 2D, de la maqueta 3D y de la esquina de la app.
/// Igual que Configuracion.kt. Las dos opciones se recuerdan al cerrar la app.
Future<void> mostrarAjustes(BuildContext context) => showDialog<void>(
  context: context,
  builder: (context) => ValueListenableBuilder(
    valueListenable: ajustesTema,
    builder: (context, a, _) => AlertDialog(
      title: const Text('Ajustes'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Modo desarrollador'),
            subtitle: const Text('Opciones para quien desarrolla la app.'),
            value: a.desarrollador,
            onChanged: (v) => ajustesTema.value = a.copyWith(desarrollador: v),
          ),
          if (a.desarrollador)
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Marca de agua'),
              subtitle: const Text('«copyright @gabrielhuav» en el plano, el 3D y la app.'),
              value: a.marca,
              onChanged: (v) => ajustesTema.value = a.copyWith(marca: v),
            ),
        ],
      ),
      actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text('Listo'))],
    ),
  ),
);
