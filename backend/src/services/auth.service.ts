import { LoginInput, RegisterInput } from "../models/auth.model";
import { AuthenticatedUser, PublicUser } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";
import { comparePassword, hashPassword } from "../utils/password";
import { HttpError } from "../utils/http-error";
import { signAccessToken } from "../utils/jwt";
import { BaseService } from "./base.service";

interface AuthResult {
  user: PublicUser;
  token: string;
}

export class AuthService extends BaseService {
  constructor(private readonly userRepository: UserRepository = new UserRepository()) {
    super();
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new HttpError(400, "Email is already in use");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.userRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role ?? "buyer"
    });

    const token = signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role
    });

    return { user, token };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    const isMatch = await comparePassword(input.password, user.passwordHash);

    if (!isMatch) {
      throw new HttpError(401, "Invalid email or password");
    }

    const safeUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const authUser: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    return {
      user: safeUser,
      token: signAccessToken(authUser)
    };
  }
}
