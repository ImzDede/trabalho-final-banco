import pool from "../config/db";

export class PatientRepository {
    
    async verifyCpfExists(cpf: string, ignoreId?: string) {
        let query = 'SELECT id FROM pacientes WHERE cpf = $1';
        let values = [cpf];

        if (ignoreId) {
            query += ' AND id != $2';
            values.push(ignoreId);
        }

        const result = await pool.query(query, values);
        return result.rows[0] ?? null;
    }

    async create(id: string, data: {
        nome: string,
        dataNascimento: string,
        cpf?: string,
        telefone: string,
        terapeutaId: string
    }) {
        const query = `
            INSERT INTO pacientes (id, nome, data_nascimento, cpf, telefone, terapeuta_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *;
        `;
        const values = [id, data.nome, data.dataNascimento, data.cpf || null, data.telefone, data.terapeutaId];
        
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async getName(patientId: string) {
        const result = await pool.query('SELECT nome FROM pacientes WHERE id = $1', [patientId]);
        return result.rows[0]?.nome;
    }

    async getTherapistId(patientId: string) {
        const result = await pool.query('SELECT terapeuta_id FROM pacientes WHERE id = $1', [patientId]);
        return result.rows[0]?.terapeuta_id;
    }

    async list(params: {
        limit: number;
        offset: number;
        orderBy: string;
        direction: string;
        nome?: string;
        cpf?: string;
        terapeutaId?: string;
    }) {
        const values: any[] = [];
        let whereClause = 'WHERE 1=1';

        if (params.nome) {
            whereClause += ` AND p.nome ILIKE $${values.length + 1}`;
            values.push(`%${params.nome}%`);
        }

        if (params.cpf) {
            whereClause += ` AND p.cpf = $${values.length + 1}`;
            values.push(params.cpf);
        }

        if (params.terapeutaId) {
            whereClause += ` AND p.terapeuta_id = $${values.length + 1}`;
            values.push(params.terapeutaId);
        }

        const queryCount = `SELECT COUNT(*) as total FROM pacientes p ${whereClause}`;
        
        const limitParamIndex = values.length + 1;
        const offsetParamIndex = values.length + 2;
        values.push(params.limit, params.offset);

        const queryData = `
            SELECT 
                p.id, 
                p.nome, 
                p.data_nascimento AS "dataNascimento", 
                p.cpf, 
                p.telefone, 
                p.status,
                p.terapeuta_id AS "terapeutaId",
                u.nome AS "terapeutaNome"
            FROM pacientes p
            JOIN usuarios u ON p.terapeuta_id = u.id
            ${whereClause}
            ORDER BY p.${params.orderBy} ${params.direction}
            LIMIT $${limitParamIndex} OFFSET $${offsetParamIndex}
        `;

        const [resultData, resultCount] = await Promise.all([
            pool.query(queryData, values),
            pool.query(queryCount, values.slice(0, values.length - 2)) 
        ]);

        return {
            patientRows: resultData.rows,
            total: Number(resultCount.rows[0].total)
        };
    }

    async findById(id: string) {
        const query = `
            SELECT 
                p.*,
                u.nome AS "terapeutaNome"
            FROM pacientes p
            JOIN usuarios u ON p.terapeuta_id = u.id
            WHERE p.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async update(id: string, data: any) {
        const query = `
            UPDATE pacientes
            SET
                nome = COALESCE($1, nome),
                data_nascimento = COALESCE($2, data_nascimento),
                cpf = COALESCE($3, cpf),
                telefone = COALESCE($4, telefone),
                status = COALESCE($5, status),
                terapeuta_id = COALESCE($6, terapeuta_id)
            WHERE id = $7
            RETURNING *;
        `;
        const values = [
            data.nome ?? null,
            data.dataNascimento ?? null,
            data.cpf ?? null,
            data.telefone ?? null,
            data.status ?? null,
            data.terapeutaId ?? null,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async delete(id: string) {
        await pool.query('DELETE FROM pacientes WHERE id = $1', [id]);
    }
}