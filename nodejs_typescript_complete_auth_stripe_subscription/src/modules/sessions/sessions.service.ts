import { Session } from "../../database/models/Session";
import { Op } from "sequelize";

export class SessionsService {

  static async getUserSessions(userId: number) {
    return await Session.findAll({
      where: {
        userId,
        revoked: false,
        expiresAt: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
    });
  }

  static async revokeSession(sessionId: number, userId: number) {
    const session = await Session.findOne({
      where: { id: sessionId, userId },
    });

    if (!session) throw new Error("Session not found");

    await session.update({ revoked: true });
  }

  static async revokeAll(userId: number) {
    await Session.update(
      { revoked: true },
      { where: { userId } }
    );
  }
}
