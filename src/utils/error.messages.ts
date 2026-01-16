export const HTTP_ERRORS = {
    BAD_REQUEST: {
        VALIDATION: {
            REQUIRED: "Este campo é obrigatório.",
            UUID: "Identificador inválido (não é um UUID).",
            DATE_FORMAT: "Data inválida. Use o formato AAAA-MM-DD.",
            INTEGER: "O valor deve ser um número inteiro.",
            URL: "URL inválida.",
            PHONE: {
                LENGTH: "O telefone deve ter entre 8 e 20 dígitos.",
                INVALID: "O telefone deve conter apenas números."
            },
            CPF: {
                FORMAT: "CPF deve estar no formato 000.000.000-00",
                INVALID: "O CPF informado é inválido."
            }
        },

        // Módulo: Usuário
        USER: {
            NAME: "O nome completo é obrigatório.",
            REGISTRATION: {
                LENGTH: "A matrícula deve ter exatamente 7 caracteres.",
                NUMBER: "A matrícula deve conter apenas números."
            },
            PASSWORD: {
                SHORT: "A senha é muito curta (mínimo de 8 caracteres).",
                UPPERCASE: "A senha precisa ter pelo menos uma letra maiúscula.",
                LOWERCASE: "A senha precisa ter pelo menos uma letra minúscula.",
                NUMBER: "A senha precisa ter pelo menos um número.",
                SPECIAL: "A senha precisa ter pelo menos um caractere especial (!@#$...).",
                MISMATCH: "Informe uma senha diferente da atual."
            },
            EMAIL: "Insira um e-mail válido (ex: nome@dominio.com)."
        },

        NOTIFICATION: {
            ID_ARRAY: "A lista de IDs deve conter apenas números positivos."
        },

        AVAILABILITY: {
            DAY_INVALID: "Dia da semana inválido (0=Dom, 6=Sáb).",
            HOUR_RANGE: "Os atendimentos devem ocorrer entre 08:00 e 18:00.",
            HOUR_ORDER: "A hora final não pode ser anterior à hora inicial.",
            CONFLICT: (day: number) => `Você tem um horário conflitante no dia ${day}. Verifique sua agenda.`
        },

        SESSION: {
            INVALID_HOUR: "Hora inválida (deve ser entre 08 e 18).",
            INVALID_ROOM: "Sala inválida (deve ser um número positivo).",
            INVALID_STATUS: "Status da sessão inválido."
        }
    },

    UNAUTHORIZED: {
        CREDENTIALS_INVALID: "E-mail ou senha incorretos.",
        TOKEN_INVALID: "Sua sessão expirou ou é inválida. Faça login novamente.",
        TOKEN_MISSING: "Você precisa estar logado para acessar este recurso."
    },

    FORBIDDEN: {
        DEFAULT: "Acesso negado.",
        ADMIN_ONLY: "Acesso negado. Apenas administradores podem realizar esta ação.",
        
        PATIENT: {
            NOT_YOURS: "Acesso negado. Apenas a terapeuta responsável pode realizar esta ação.",
            DELETE: "Você não tem permissão para excluir esta paciente.",
            TRANSFER: "Apenas administradores podem transferir pacientes." // <--- ADICIONADO
        },
        
        SESSION: {
            SCHEDULE_NOT_YOURS: "Permissão negada para agendar este paciente.",
            HISTORY_NOT_YOURS: "Permissão negada para visualizar o histórico deste paciente.",
            MANAGE_NOT_YOURS: "Permissão negada. Você não pode alterar ou excluir uma sessão que não é sua."
        }
    },

    NOT_FOUND: {
        ROUTE: "Rota não encontrada.",
        USER: "Usuário não encontrado.",
        THERAPIST: "A terapeuta informada não foi encontrada.",
        PATIENT: "Paciente não encontrada.",
        SESSION: "Sessão não encontrada."
    },

    CONFLICT: {
        USER: {
            EMAIL_EXISTS: "Este e-mail já está sendo usado por outro usuário.",
            REGISTRATION_EXISTS: "Esta matrícula já está cadastrada no sistema."
        },
        PATIENT: {
            CPF_EXISTS: "Já existe uma paciente cadastrada com este CPF."
        },
        SESSION: {
            ROOM_OCCUPIED: "Já existe uma sessão agendada para essa sala nesse horário.",
            THERAPIST_BUSY: "Você já tem uma sessão para esse horário.",
            RESCHEDULE_ROOM: "Não foi possível reagendar: Sala já ocupada no novo horário.",
            RESCHEDULE_THERAPIST: "Não foi possível reagendar: Você já tem atendimento no novo horário."
        }
    },

    INTERNAL: {
        SERVER_ERROR: "Ocorreu um erro inesperado no servidor. Tente novamente mais tarde.",
        JWT_SECRET_MISSING: "Erro de configuração no servidor (JWT)."
    }
};