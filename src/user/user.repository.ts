import pool from "../config/db";

export class UserRepository {
    async findById(id: string) {
        const result = await pool.query('SELECT * FROM usuarios WHERE id = $1', [id]);
        return result.rows[0];
    }

    async findByEmail(email: string) {
        const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        return result.rows[0];
    }

    async getName(userId: string) {
        const result = await pool.query('SELECT nome FROM usuarios WHERE id = $1', [userId]);
        return result.rows[0]?.nome;
    }

    async verifyEmailExist(email: string, ignoreId?: string) {
        let query = 'SELECT id FROM usuarios WHERE email = $1'
        let values = [email]

        if (ignoreId) {
            query += ' AND id != $2'
            values.push(ignoreId)
        }

        const result = await pool.query(query, values)
        return result.rows[0] ?? null;
    }

    async verifyRegistrationExist(registration: string, ignoreId?: string) {
        let query = 'SELECT id FROM usuarios WHERE matricula = $1'
        let values = [registration]

        if (ignoreId) {
            query += ' AND id != $2'
            values.push(ignoreId)
        }

        const result = await pool.query(query, values)
        return result.rows[0] ?? null;
    }

    async create(
        id: string,
        passwordHash: string,
        data: {
            nome: string,
            email: string,
            permAdmin: boolean,
            matricula: string,
            telefone?: string
        }) {
        const query = `INSERT INTO usuarios (id, nome, email, senha_hash, perm_admin, matricula, telefone) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING nome, email, perm_admin AS "permAdmin", matricula, telefone`;
        const result = await pool.query(query, [id, data.nome, data.email, passwordHash, data.permAdmin, data.matricula, data.telefone]);
        return result.rows[0];
    }

    async list(params: {
        limit: number;
        offset: number;
        orderBy: 'nome' | 'created_at';
        direction: 'ASC' | 'DESC';
        nome?: string;
    }) {
        const values: any[] = [];
        let whereClause = 'WHERE 1=1';

        if (params.nome !== undefined) {
            whereClause += ` AND nome ILIKE $${values.length + 1}`;
            values.push(`%${params.nome}%`);
        }

        const queryCount = `SELECT COUNT(*) as total FROM usuarios ${whereClause}`;
        const countValues = [...values];

        const limitParamIndex = values.length + 1;
        const offsetParamIndex = values.length + 2;
        values.push(params.limit, params.offset);

        const queryData = `
            SELECT id, nome, created_at
            FROM usuarios 
            ${whereClause}
            ORDER BY ${params.orderBy} ${params.direction} 
            LIMIT $${limitParamIndex} OFFSET $${offsetParamIndex}
        `;

        const [resultData, resultCount] = await Promise.all([
            pool.query(queryData, values),
            pool.query(queryCount, countValues)
        ]);

        return {
            userRows: resultData.rows,
            total: Number(resultCount.rows[0].total)
        };
    }

    async delete(id: string) {
        await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
    }

    async update(id: string, data: {
        nome?: string | null,
        email?: string | null,
        matricula?: string | null,
        telefone?: string | null,
        senhaHash?: string | null,
        permAdmin?: boolean | null;
    }) {
        const query = `
            UPDATE usuarios 
            SET 
                nome = COALESCE($1, nome),
                email = COALESCE($2, email),
                telefone = COALESCE($3, telefone),
                matricula = COALESCE($4, matricula),
                senha_hash = COALESCE($5, senha_hash),
                perm_admin = COALESCE($6, perm_admin)
            WHERE id = $7
            RETURNING id, nome, email, perm_admin as "permAdmin", matricula, telefone, created_at AS "createdAt"
        `;
        const values = [
            data.nome ?? null,
            data.email ?? null,
            data.telefone ?? null,
            data.matricula ?? null,
            data.senhaHash ?? null,
            data.permAdmin ?? null,
            id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async updateProfile(id: string, data: {
        nome?: string | null,
        email?: string | null,
        telefone?: string | null,
        senhaHash?: string | null;
    }) {
        const query = `
            UPDATE usuarios 
            SET 
                nome = COALESCE($1, nome),
                email = COALESCE($2, email),
                telefone = COALESCE($3, telefone),
                senha_hash = COALESCE($4, senha_hash)
            WHERE id = $5
            RETURNING id, nome, email, perm_admin AS "permAdmin", matricula, telefone, created_at AS "createdAt"
        `;
        const values = [
            data.nome ?? null,
            data.email ?? null,
            data.telefone ?? null,
            data.senhaHash ?? null,
            id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findAdmins() {
        const query = `SELECT id FROM usuarios WHERE perm_admin = true`;
        const result = await pool.query(query);
        return result.rows;
    }

    async findAvailableUsers(
        data: {
            diaSemana: number;
            horaInicio: number;
            horaFim: number;
        }) {
        const query = `
            SELECT 
                u.id, u.nome, 
                json_agg(
                  json_build_object(
                        'diaSemana', d.dia_semana,
                        'horaInicio', d.hora_inicio, 
                        'horaFim', d.hora_fim
                    )
                ) AS lista_disponibilidades
            FROM usuarios as u, disponibilidades as d
            WHERE u.id = d.usuario_id
			  AND d.dia_semana = $1
              AND d.hora_inicio < $3
              AND d.hora_fim > $2
            GROUP BY u.id, u.nome
			ORDER BY u.id;
        `;

        const result = await pool.query(query, [data.diaSemana, data.horaInicio, data.horaFim]);
        return result.rows;
    }
}