CREATE TABLE usuarios (
    id UUID PRIMARY KEY,
    matricula VARCHAR(7) NOT NULL UNIQUE,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    senha_hash VARCHAR(255) NOT NULL,
    perm_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE disponibilidades (
    id SERIAL PRIMARY KEY,
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    dia_semana INTEGER NOT NULL,
    hora_inicio INTEGER NOT NULL,
    hora_fim INTEGER NOT NULL
);

CREATE TABLE notificacoes (
    id SERIAL PRIMARY KEY,
    
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    
    titulo VARCHAR(255) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pacientes (
    id UUID PRIMARY KEY,
    
    nome VARCHAR(255) NOT NULL,
    data_nascimento DATE NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    
    status VARCHAR(20) DEFAULT 'atendimento',
    terapeuta_id UUID NOT NULL REFERENCES usuarios(id),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessoes (
    id SERIAL PRIMARY KEY,
    
    paciente_id UUID NOT NULL REFERENCES pacientes(id),
    usuario_id UUID NOT NULL REFERENCES usuarios(id),
    
    dia VARCHAR(10) NOT NULL,
    hora INTEGER NOT NULL,
    sala INTEGER NOT NULL,
    
    status VARCHAR(30) NOT NULL DEFAULT 'agendada' 
        CHECK (status IN ('agendada', 'realizada', 'falta', 'cancelada_paciente', 'cancelada_terapeuta')),

    updated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);