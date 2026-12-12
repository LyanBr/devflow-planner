import type {
  FocusLog,
  PlannerTask,
  Project,
  TaskStatus,
  UserSettings,
  WeeklyBlock
} from '../types/planner';

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    order: 1,
    code: 'Projeto 01',
    title: 'Jogo 2D completo',
    track: 'Unity / C#',
    trackType: 'unity',
    goal: 'Fechar ciclo completo: movimento, física, inimigos, pontuação, menu, pausa, vitória e derrota.'
  },
  {
    id: 'p4',
    order: 2,
    code: 'Projeto 04',
    title: 'API de gerenciamento de jogos',
    track: 'Java / Spring Boot / PostgreSQL',
    trackType: 'java',
    goal: 'CRUD completo, categorias/plataformas, relacionamentos JPA, validação, exceções e Swagger.'
  },
  {
    id: 'p2',
    order: 3,
    code: 'Projeto 02',
    title: 'Sistema de RPG',
    track: 'Unity / C#',
    trackType: 'unity',
    goal: 'Inventário, equipamentos, atributos/evolução, habilidades e save/load reutilizáveis.'
  },
  {
    id: 'p5',
    order: 4,
    code: 'Projeto 05',
    title: 'API de ranking de jogadores',
    track: 'Java / Spring Boot / PostgreSQL',
    trackType: 'java',
    goal: 'Registro de pontuações, leaderboard, histórico de partidas e filtros no PostgreSQL.'
  },
  {
    id: 'p3',
    order: 5,
    code: 'Projeto 03',
    title: 'IA para jogos',
    track: 'Unity / C#',
    trackType: 'unity',
    goal: 'Máquina de estados (FSM), detecção do jogador, navegação e comportamentos de NPCs.'
  },
  {
    id: 'p6',
    order: 6,
    code: 'Projeto 06',
    title: 'Persistência Cliente-Servidor',
    track: 'Unity + Java + PostgreSQL',
    trackType: 'fusion',
    goal: 'Unir o jogo Unity com a API Java/PostgreSQL para salvar progresso, configurações e ranking.'
  }
];

export const KANBAN_COLUMNS: { id: TaskStatus; title: string; short: string }[] = [
  { id: 'todo', title: 'A Fazer', short: 'Fazer' },
  { id: 'studying', title: 'Estudando', short: 'Estudo' },
  { id: 'doing', title: 'Em Desenvolvimento', short: 'Dev' },
  { id: 'done', title: 'Concluído', short: 'Feito' }
];

export const WEEK_DAYS: { id: number; name: string; short: string }[] = [
  { id: 1, name: 'Segunda', short: 'Seg' },
  { id: 2, name: 'Terça', short: 'Ter' },
  { id: 3, name: 'Quarta', short: 'Qua' },
  { id: 4, name: 'Quinta', short: 'Qui' },
  { id: 5, name: 'Sexta', short: 'Sex' },
  { id: 6, name: 'Sábado', short: 'Sáb' },
  { id: 0, name: 'Domingo', short: 'Dom' }
];

export const DEFAULT_SETTINGS: UserSettings = {
  activeProjectId: 'p1',
  weeklyGoalHours: 8,
  theme: 'dark'
};

export function createDefaultTasks(): PlannerTask[] {
  const raw: Omit<PlannerTask, 'position'>[] = [
    // Projeto 01 — Jogo 2D completo (Unity)
    { id: 't1', projectId: 'p1', kind: 'study', status: 'studying', estimate: 45, title: 'Fundamentos da Unity: Cena, GameObject, Prefab e Ciclo Update/FixedUpdate', notes: 'Entender a interface da Unity e como scripts MonoBehaviour funcionam.' },
    { id: 't2', projectId: 'p1', kind: 'study', status: 'todo', estimate: 45, title: 'Estudar Rigidbody2D, Colliders 2D e Input básico em C#', notes: 'Focar em movimentação suave e detecção de chão.' },
    { id: 't3', projectId: 'p1', kind: 'project', status: 'todo', estimate: 90, title: 'Implementar movimentação e pulo do personagem 2D', notes: 'Cenário simples com chão e câmera seguindo o jogador.' },
    { id: 't4', projectId: 'p1', kind: 'project', status: 'todo', estimate: 90, title: 'Criar obstáculos e inimigos com colisão', notes: 'Dano/derrota ao encostar e comportamento simples de patrulha.' },
    { id: 't5', projectId: 'p1', kind: 'project', status: 'todo', estimate: 60, title: 'Sistema de pontuação e coletáveis', notes: 'HUD exibindo pontos atualizados em tempo real.' },
    { id: 't6', projectId: 'p1', kind: 'project', status: 'todo', estimate: 90, title: 'Telas de Menu, Pausa, Vitória e Derrota + Build jogável', notes: 'Reiniciar fase sem bugs e gerar executável final.' },

    // Projeto 04 — API de gerenciamento de jogos (Java/Spring)
    { id: 't7', projectId: 'p4', kind: 'study', status: 'todo', estimate: 45, title: 'Revisar Spring Data JPA, relacionamentos e Bean Validation', notes: 'ManyToOne/ManyToMany entre Jogo, Categoria e Plataforma.' },
    { id: 't8', projectId: 'p4', kind: 'project', status: 'todo', estimate: 90, title: 'Modelar entidades e subir banco PostgreSQL (Docker ou local)', notes: 'Entities: Game, Category, Platform + Flyway ou JPA.' },
    { id: 't9', projectId: 'p4', kind: 'project', status: 'todo', estimate: 90, title: 'Implementar CRUD completo com DTOs e Service', notes: 'Evitar expor entidades diretamente nos controllers.' },
    { id: 't10', projectId: 'p4', kind: 'project', status: 'todo', estimate: 60, title: 'Tratamento global de exceções (@ControllerAdvice) + validações', notes: 'Respostas HTTP padronizadas (400, 404, 409).' },
    { id: 't11', projectId: 'p4', kind: 'project', status: 'todo', estimate: 60, title: 'Documentar API com Springdoc OpenAPI (Swagger) e testes', notes: 'Testar todos os fluxos pelo Swagger/Postman.' },

    // Projeto 02 — Sistema de RPG (Unity)
    { id: 't12', projectId: 'p2', kind: 'study', status: 'todo', estimate: 60, title: 'Estudar ScriptableObjects e arquitetura desacoplada em C#', notes: 'Ideal para modelar itens, equipamentos e habilidades.' },
    { id: 't13', projectId: 'p2', kind: 'project', status: 'todo', estimate: 120, title: 'Criar estrutura de itens, inventário e slots de equipamento', notes: 'Adicionar, remover, empilhar e equipar itens.' },
    { id: 't14', projectId: 'p2', kind: 'project', status: 'todo', estimate: 90, title: 'Implementar atributos, XP e evolução de nível', notes: 'Modificar status ao equipar itens e subir de nível.' },
    { id: 't15', projectId: 'p2', kind: 'project', status: 'todo', estimate: 90, title: 'Sistema de habilidades com cooldown e custo', notes: 'Disparar ao menos 2 ou 3 habilidades com feedback na UI.' },
    { id: 't16', projectId: 'p2', kind: 'project', status: 'todo', estimate: 90, title: 'Salvar e carregar inventário/atributos em JSON local', notes: 'Persistir estado completo entre sessões.' },

    // Projeto 05 — API de ranking de jogadores (Java/Spring)
    { id: 't17', projectId: 'p5', kind: 'study', status: 'todo', estimate: 45, title: 'Revisar JPQL, paginação (Pageable) e índices no PostgreSQL', notes: 'Consultas ordenadas e filtros por período/jogo.' },
    { id: 't18', projectId: 'p5', kind: 'project', status: 'todo', estimate: 90, title: 'Modelar Player, MatchHistory e ScoreEntry no PostgreSQL', notes: 'Registrar histórico completo de partidas.' },
    { id: 't19', projectId: 'p5', kind: 'project', status: 'todo', estimate: 90, title: 'Endpoints de envio de pontuação e cálculo de ranking', notes: 'Retornar top N, posição do jogador e paginação.' },
    { id: 't20', projectId: 'p5', kind: 'project', status: 'todo', estimate: 75, title: 'Filtros avançados de histórico e estatísticas do jogador', notes: 'Ex.: melhor pontuação, média e partidas recentes.' },

    // Projeto 03 — IA para jogos (Unity)
    { id: 't21', projectId: 'p3', kind: 'study', status: 'todo', estimate: 60, title: 'Estudar Finite State Machine (FSM) e NavMesh / Pathfinding 2D', notes: 'Separar estados em classes ou interface IState.' },
    { id: 't22', projectId: 'p3', kind: 'project', status: 'todo', estimate: 90, title: 'Implementar máquina de estados base (Patrulha, Alerta, Ataque)', notes: 'Transições limpas e fáceis de depurar.' },
    { id: 't23', projectId: 'p3', kind: 'project', status: 'todo', estimate: 90, title: 'Sistema de detecção do jogador (campo de visão / raio + obstáculos)', notes: 'Usar Raycast/Overlap para checar linha de visão.' },
    { id: 't24', projectId: 'p3', kind: 'project', status: 'todo', estimate: 90, title: 'Navegação por waypoints e variação de comportamento por NPC', notes: 'Testar 2 tipos de NPC com estados distintos.' },

    // Projeto 06 — Persistência Cliente-Servidor (Unity + Java)
    { id: 't25', projectId: 'p6', kind: 'study', status: 'todo', estimate: 45, title: 'Estudar UnityWebRequest (async/coroutines) e serialização JSON', notes: 'Comunicação HTTP segura com a API Spring Boot.' },
    { id: 't26', projectId: 'p6', kind: 'project', status: 'todo', estimate: 90, title: 'Endpoints na API Java para SaveState, partidas e configurações', notes: 'Salvar/carregar progresso JSON e preferências do jogador.' },
    { id: 't27', projectId: 'p6', kind: 'project', status: 'todo', estimate: 120, title: 'Integrar mini-jogo Unity para enviar score e salvar progresso', notes: 'Fluxo ponta a ponta: jogar -> salvar -> fechar -> carregar -> ver ranking.' },
    { id: 't28', projectId: 'p6', kind: 'project', status: 'todo', estimate: 60, title: 'Polimento final, README com arquitetura e vídeo/GIF de demonstração', notes: 'Deixar pronto para portfólio mostrando Unity + Java + PostgreSQL.' }
  ];

  return raw.map((t, index) => ({ ...t, position: index }));
}

export function createDefaultBlocks(): WeeklyBlock[] {
  return [
    { id: 'b1', dayOfWeek: 1, timeLabel: 'Dia / Rotina', title: 'Trabalho / Aulas + Afazeres básicos', category: 'chore', minutes: 120, done: false },
    { id: 'b2', dayOfWeek: 1, timeLabel: '19:30 - 20:00', title: 'Estudo focado (conceito da tarefa atual)', category: 'study', minutes: 30, done: false },
    { id: 'b3', dayOfWeek: 1, timeLabel: '20:00 - 20:45', title: 'Projeto ativo (aplicar o que estudou)', category: 'project', minutes: 45, done: false },

    { id: 'b4', dayOfWeek: 2, timeLabel: 'Dia / Rotina', title: 'Afazeres da semana (casa, compras, academia)', category: 'chore', minutes: 90, done: false },
    { id: 'b5', dayOfWeek: 2, timeLabel: '19:30 - 19:55', title: 'Estudo rápido / documentação', category: 'study', minutes: 25, done: false },
    { id: 'b6', dayOfWeek: 2, timeLabel: '19:55 - 20:45', title: 'Projeto ativo (mão na massa)', category: 'project', minutes: 50, done: false },

    { id: 'b7', dayOfWeek: 3, timeLabel: 'Livre / Noite', title: 'Afazeres acumulados + Descanso (dia tampão)', category: 'rest', minutes: 90, done: false },

    { id: 'b8', dayOfWeek: 4, timeLabel: 'Dia / Rotina', title: 'Rotina normal + Compromissos pessoais', category: 'chore', minutes: 90, done: false },
    { id: 'b9', dayOfWeek: 4, timeLabel: '19:30 - 19:55', title: 'Estudo focado (tirar dúvidas da semana)', category: 'study', minutes: 25, done: false },
    { id: 'b10', dayOfWeek: 4, timeLabel: '19:55 - 20:45', title: 'Projeto ativo (fechar micro-entrega)', category: 'project', minutes: 50, done: false },

    { id: 'b11', dayOfWeek: 5, timeLabel: '19:00 - 20:15', title: 'Projeto ativo (consolidar e commitar código)', category: 'project', minutes: 75, done: false },
    { id: 'b12', dayOfWeek: 5, timeLabel: 'Noite', title: 'Lazer / Descanso', category: 'rest', minutes: 120, done: false },

    { id: 'b13', dayOfWeek: 6, timeLabel: '09:30 - 10:15', title: 'Estudo aprofundado da trilha atual', category: 'study', minutes: 45, done: false },
    { id: 'b14', dayOfWeek: 6, timeLabel: '10:15 - 12:00', title: 'Bloco longo de desenvolvimento no projeto', category: 'project', minutes: 105, done: false },
    { id: 'b15', dayOfWeek: 6, timeLabel: 'Tarde', title: 'Afazeres pessoais e tempo livre', category: 'chore', minutes: 120, done: false },

    { id: 'b16', dayOfWeek: 0, timeLabel: '18:00 - 18:30', title: 'Organizar afazeres e tarefas da próxima semana', category: 'chore', minutes: 30, done: false },
    { id: 'b17', dayOfWeek: 0, timeLabel: 'Resto do dia', title: 'Descanso total para recarregar energia', category: 'rest', minutes: 180, done: false }
  ];
}

export function createDefaultFocusLogs(): FocusLog[] {
  return [];
}
