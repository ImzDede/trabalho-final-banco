import pool from "../config/db";

export class SessionRepository {
    async create(
        userId: string,
        data: {
            pacienteId: string,
            dia: string,
            hora: number,
            sala: number
        }) {
        const query = `
            INSERT INTO sessoes (paciente_id, usuario_id, dia, hora, sala, status)
            VALUES ($1, $2, $3, $4, $5, 'agendada')
            RETURNING 
                id, 
                dia, 
                hora, 
                sala, 
                status, 
                created_at AS "createdAt";
        `;

        const values = [data.pacienteId, userId, data.dia, data.hora, data.sala];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async verifyConflictRoom(
        data: { dia: string, hora: number, sala: number },
        excludeSessionId?: number
    ) {
        let query = `
            SELECT id FROM sessoes 
            WHERE dia = $1 AND hora = $2 AND sala = $3
            AND (status = 'agendada' OR status = 'realizada')
        `;
        const values: any[] = [data.dia, data.hora, data.sala];
        
        if (excludeSessionId) {
            query += ` AND id != $4`;
            values.push(excludeSessionId);
        }
        
        const result = await pool.query(query, values);
        return result.rows[0]?.id ?? null;
    }

    async verifyConflictHour(
        userId: string,
        data: { dia: string, hora: number },
        excludeSessionId?: number
    ) {
        let query = `
            SELECT id FROM sessoes 
            WHERE dia = $1 AND hora = $2 AND usuario_id = $3
            AND (status = 'agendada' OR status = 'realizada')
        `;
        const values: any[] = [data.dia, data.hora, userId];
        
        if (excludeSessionId) {
            query += ` AND id != $4`;
            values.push(excludeSessionId);
        }
        
        const result = await pool.query(query, values);
        return result.rows[0]?.id ?? null;
    }

    async getTherapistId(sessionId: number) {
        const result = await pool.query('SELECT usuario_id FROM sessoes WHERE id = $1', [sessionId]);
        return result.rows[0]?.usuario_id ?? null;
    }

    async getById(sessionId: number) {
        const query = `
            SELECT 
                s.id,
                s.dia,
                s.hora,
                s.sala,
                s.status,
                s.usuario_id AS "usuarioId",
                s.created_at AS "createdAt",
                p.nome AS "patientName",
                u.nome AS "therapistName"
            FROM sessoes s
            JOIN pacientes p ON s.paciente_id = p.id
            JOIN usuarios u ON s.usuario_id = u.id
            WHERE s.id = $1
        `;
        const result = await pool.query(query, [sessionId]);
        return result.rows[0];
    }

    async list(params: {
        start: string,
        end: string,
        status?: string,
        filterPatientId?: string,
        filterUserId?: string
    }) {
        let whereClause = `WHERE s.dia >= $1 AND s.dia <= $2`;
        let values: any[] = [params.start, params.end];

        if (params.status) {
            whereClause += ` AND s.status = $${values.length + 1}`;
            values.push(params.status);
        }

        if (params.filterPatientId) {
            whereClause += ` AND s.paciente_id = $${values.length + 1}`;
            values.push(params.filterPatientId);
        }

        if (params.filterUserId) {
            whereClause += ` AND s.usuario_id = $${values.length + 1}`;
            values.push(params.filterUserId);
        }

        const query = `
            SELECT
                s.id,
                s.dia,
                s.hora,
                s.sala,
                s.status,
                p.nome AS "patientName",
                u.nome AS "therapistName"
            FROM sessoes s
            JOIN pacientes p ON s.paciente_id = p.id
            JOIN usuarios u ON s.usuario_id = u.id
            ${whereClause}
            ORDER BY s.dia ASC, s.hora ASC;
        `;

        const result = await pool.query(query, values);
        return result.rows;
    }

    async updateStatus(sessionId: number, status: string) {
        const query = `
            UPDATE sessoes 
            SET status = $1, updated_at = NOW() 
            WHERE id = $2 
            RETURNING id, status, updated_at AS "updatedAt";
        `;
        const result = await pool.query(query, [status, sessionId]);
        return result.rows[0];
    }

    async update(sessionId: number, data: any) {
        const query = `
            UPDATE sessoes
            SET 
                dia = COALESCE($1, dia),
                hora = COALESCE($2, hora),
                sala = COALESCE($3, sala),
                updated_at = NOW()
            WHERE id = $4
            RETURNING id, dia, hora, sala, status, updated_at AS "updatedAt";
        `;
        const values = [
            data.dia ?? null,
            data.hora ?? null,
            data.sala ?? null,
            sessionId
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async delete(sessionId: number) {
        await pool.query('DELETE FROM sessoes WHERE id = $1', [sessionId]);
    }
}