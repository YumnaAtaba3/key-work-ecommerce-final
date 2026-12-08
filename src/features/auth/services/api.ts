/* eslint-disable @typescript-eslint/no-unused-vars */
import { httpClient } from "../../../lib/axios";
import type { ILoginPayload, ILoginResponse } from "../log-in-page/types";
import type { ISignUpPayload, IUser } from "../sign-up-page/types";
import { userStorage } from "../storage/userStorage";

const LOCAL_USERS_KEY = "exclusive_local_users";

interface LocalUser extends IUser {
  password: string;
}

interface DummyJsonUserResponse {
  id: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  email: string;
  role?: string;
}

interface DummyJsonAuthResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  accessToken: string;
  refreshToken: string;
}

function getLocalUsers(): LocalUser[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUser[]) : [];
  } catch {
    return [];
  }
}

function saveLocalUser(user: LocalUser): void {
  const users = getLocalUsers().filter(
    (u) => u.email.toLowerCase() !== user.email.toLowerCase()
  );
  users.push(user);
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

class AuthServices {
  private readonly usersEndPoint = "/users";
  private readonly authEndPoint = "/auth";

  async signUp(payload: ISignUpPayload): Promise<IUser> {
    const [firstName, ...rest] = payload.name.trim().split(/\s+/);
    const lastName = rest.join(" ") || firstName;

    const response = await httpClient.post<DummyJsonUserResponse>(
      `${this.usersEndPoint}/add`,
      {
        firstName,
        lastName,
        email: payload.email,
        password: payload.password,
        image: payload.avatar,
      }
    );

    const createdUser: IUser = {
      id: response.data.id || Date.now(),
      name: payload.name,
      email: response.data.email || payload.email,
      role: "customer",
    };

    saveLocalUser({ ...createdUser, password: payload.password });
    return createdUser;
  }

  async login(payload: ILoginPayload): Promise<ILoginResponse> {
    const localUser = getLocalUsers().find(
      (u) =>
        u.email.toLowerCase() === payload.email.trim().toLowerCase() &&
        u.password === payload.password
    );

    if (localUser) {
      const encoded = btoa(
        JSON.stringify({ id: localUser.id, email: localUser.email })
      );
      const accessToken = `ey_local_${encoded}`;
      const refreshToken = `ey_local_refresh_${encoded}`;
      userStorage.set(accessToken);
      return { access_token: accessToken, refresh_token: refreshToken };
    }

    let username = payload.email.trim();
    if (username.includes("@")) {
      const lookup = await httpClient.get<{ users: DummyJsonUserResponse[] }>(
        `${this.usersEndPoint}/filter`,
        { params: { key: "email", value: username } }
      );
      if (lookup.data.users?.length && lookup.data.users[0].username) {
        username = lookup.data.users[0].username;
      }
    }

    const response = await httpClient.post<DummyJsonAuthResponse>(
      `${this.authEndPoint}/login`,
      {
        username,
        password: payload.password,
      }
    );

    const result: ILoginResponse = {
      access_token: response.data.accessToken,
      refresh_token: response.data.refreshToken,
    };

    if (result.access_token) userStorage.set(result.access_token);
    return result;
  }

  async getProfile(_p0?: string): Promise<IUser> {
    const token = userStorage.get();
    if (!token) throw new Error("No access token found — please log in again.");

    if (token.startsWith("ey_local_")) {
      const payload = JSON.parse(atob(token.replace("ey_local_", ""))) as {
        id: number;
        email: string;
      };
      const localUser = getLocalUsers().find(
        (u) => u.email.toLowerCase() === payload.email.toLowerCase()
      );
      if (localUser) {
        return {
          id: localUser.id,
          name: localUser.name,
          email: localUser.email,
          role: localUser.role || "customer",
        };
      }
    }

    const response = await httpClient.get<DummyJsonUserResponse>(
      `${this.authEndPoint}/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      id: response.data.id,
      name:
        [response.data.firstName, response.data.lastName]
          .filter(Boolean)
          .join(" ") ||
        response.data.username ||
        response.data.email,
      email: response.data.email,
      role: response.data.role || "customer",
    };
  }

  async refreshToken(refreshToken: string): Promise<ILoginResponse> {
    const response = await httpClient.post<{
      accessToken: string;
      refreshToken: string;
    }>(`${this.authEndPoint}/refresh`, { refreshToken });
    return {
      access_token: response.data.accessToken,
      refresh_token: response.data.refreshToken,
    };
  }
}

export default new AuthServices();
