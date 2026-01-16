import { Pool, PoolClient } from "pg";

export class AvailabilityRepository {
    constructor(private readonly client: PoolClient | Pool) {}

    async create(
        userId: string,
        data: {
            diaSemana: number,
            horaInicio: number,
            horaFim: number
        }) {
        const query = `
                INSERT INTO disponibilidades (usuario_id, dia_semana, hora_inicio, hora_fim)
                VALUES ($1, $2, $3, $4)
                RETURNING dia_semana AS "diaSemana", hora_inicio AS "horaInicio", hora_fim AS "horaFim";
            `;

        const result = await this.client.query(query, [userId, data.diaSemana, data.horaInicio, data.horaFim])
        return result.rows[0];
    }

    async getByUser(userId: string) {
        const query = `
            SELECT dia_semana AS "diaSemana", hora_inicio AS "horaInicio", hora_fim AS "horaFim"
            FROM disponibilidades
            WHERE usuario_id = $1
        `;

        const result = await this.client.query(query, [userId]);
        return result.rows;
    }

    async deleteByUser(userId: string) {
        await this.client.query('DELETE FROM disponibilidades WHERE usuario_id = $1', [userId]);
    }
}