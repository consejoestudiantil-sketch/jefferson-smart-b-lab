// Programa del 30 de noviembre. Las rotaciones son propuestas de la logística.
export const november = {
  date: "lunes 30 de noviembre de 2026",
  time: "1:20 a 2:45 p. m.",
  start: "2026-11-30T18:20:00Z",
  end: "2026-11-30T19:45:00Z",
  instructions: "Durante el almuerzo, Luis Eduardo dará las instrucciones de la jornada en la cafetería.",
};

export type Track = {
  id: string;
  grade: string;
  partner: string;
  location: string | null;
  sessions: { title: string; detail: string }[];
  note: string;
};

export const tracks: Track[] = [
  {
    id: "20261130-0000-4000-8000-000000000009", grade: "9°",
    partner: "For Beyond y Concept Academy", location: null,
    sessions: [
      { title: "Taller psicotécnico", detail: "For Beyond" },
      { title: "Innovación musical", detail: "Concept Academy" },
    ],
    note: "La distribución de grupos, los salones y un posible tercer taller de tecnología e innovación están por confirmar.",
  },
  {
    id: "20261130-0000-4000-8000-000000000010", grade: "10°",
    partner: "Pontificia Universidad Javeriana", location: "Salones 10A y 10B",
    sessions: [
      { title: "Taller 1 (por confirmar)", detail: "10A · Grupo 1 de 1:20 a 2:00 p. m. y grupo 2 de 2:05 a 2:45 p. m." },
      { title: "¿Por qué compramos lo que compramos? Así funciona tu mente", detail: "Economía · Jaime Ahcar, director del programa de Economía. 10B · Grupo 2 de 1:20 a 2:00 p. m. y grupo 1 de 2:05 a 2:45 p. m." },
    ],
    note: "Rotación propuesta en dos grupos. El salón 10C queda de reserva.",
  },
  {
    id: "20261130-0000-4000-8000-000000000011", grade: "11°",
    partner: "Universidad Autónoma de Occidente (UAO)", location: "Teatro",
    sessions: [
      { title: "Ecosistemas de marca (nombre por confirmar)", detail: "Profesor Milton Sabogal, Mercadeo y Negocios. Todo el grado se reúne en el Teatro de 1:20 a 2:45 p. m." },
    ],
    note: "Si la UAO trae un segundo taller, la franja se dividirá en dos bloques.",
  },
  {
    id: "20261130-0000-4000-8000-000000000012", grade: "12°",
    partner: "Universidad ICESI", location: "Salones 12A y 12B",
    sessions: [
      { title: "Comunicación: marca personal", detail: "12A · Grupo 1 de 1:20 a 2:00 p. m. y grupo 2 de 2:05 a 2:45 p. m." },
      { title: "Marketing: neuromarketing", detail: "12B · Grupo 2 de 1:20 a 2:00 p. m. y grupo 1 de 2:05 a 2:45 p. m." },
    ],
    note: "Rotación propuesta en dos grupos. El salón 12C queda de reserva. Talleristas por confirmar.",
  },
];

export const international = [
  { partner: "TBS Education", workshop: "Entrepreneurship", room: "Jaguar Room", detail: "Yancy Vaillant, Full Professor of Strategy. Modalidad por confirmar: presencial o videoconferencia." },
  { partner: "Camosun College, Canadá", workshop: "Taller en inglés · Tema por confirmar", room: "Tomasa Room · Centro Cultural", detail: "Modalidad virtual. Tallerista por confirmar." },
  { partner: "University of Alberta, Canadá", workshop: "Taller por confirmar", room: "Sala de Audiovisuales · Centro Cultural", detail: "Tallerista y modalidad por confirmar." },
];

export function gradeLabel(grade: string) {
  return grade.replace("°", ".º");
}

export function trackTitle(track: Track) {
  return `Bootcamp de ${gradeLabel(track.grade)}`;
}
