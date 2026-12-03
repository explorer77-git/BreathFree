import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

export interface Assessment {
  id: string;
  age: number;
  sex: string;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
  heartRate: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  cigarettesPerDay: number;
  yearsSmoking: number;
  smokingStatus?: string;
  smokingStartAge?: number;
  fev1Ml?: number;
  fvcMl?: number;
  fev1Fvc?: number;
  pefMlS?: number;
  totalCholesterol?: number;
  spo2?: number;
  previousQuitAttempts: number;
  motivationLevel: number;
  timestamp: string;
  isBaseline: boolean;
  healthScore: number | null;
  healthScoreSource: 'ml' | 'pending';
  healthImpactCategory?: string | null;
  deviceReadingSource?: 'ESP32' | 'manual';
  notes?: string;
}

export interface UserProfile {
  email: string;
  name: string;
  dateJoined: string;
}

type AssessmentInput = Omit<
  Assessment,
  | 'id'
  | 'timestamp'
  | 'isBaseline'
  | 'healthScore'
  | 'healthScoreSource'
  | 'healthImpactCategory'
>;

interface AuthContextType {
  user: UserProfile | null;
  authReady: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  saveAssessment: (data: AssessmentInput) => Promise<Assessment>;
  getAllAssessments: () => Assessment[];
  getLatestAssessment: () => Assessment | null;
  getBaselineAssessment: () => Assessment | null;
  refreshAssessments: () => Promise<Assessment[]>;
  deleteAssessment: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:5000/api';
const TOKEN_KEY = 'breathfree_token';
const USER_KEY = 'currentUser';

interface ApiUser {
  id: string;
  name: string;
  email: string;
  dateJoined?: string;
  profile?: Record<string, unknown>;
}

interface AuthResponse {
  token?: string;
  user?: ApiUser;
  message?: string;
}

interface ApiAssessment extends Record<string, unknown> {
  _id?: string;
  id?: string;
  timestamp?: string;
  createdAt?: string;
  isBaseline?: boolean;
  healthImpactScore?: number | null;
  healthImpactCategory?: string | null;
  healthScoreSource?: 'ml' | 'pending';
}

interface ApiError {
  message?: string;
  errors?: Array<{ path?: string[]; message?: string }>;
}

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

function toUserProfile(apiUser: ApiUser): UserProfile {
  return {
    name: apiUser.name,
    email: apiUser.email,
    dateJoined: apiUser.dateJoined ?? new Date().toISOString(),
  };
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await readJson<T & ApiError>(response);

  if (!response.ok) {
    const details = result as ApiError;
    const validationDetails = details.errors
      ?.map((item) => item.message)
      .filter(Boolean)
      .join(' ');

    const message =
      [details.message, validationDetails].filter(Boolean).join(' ') ||
      `Request failed (${response.status})`;

    throw new ApiRequestError(message, response.status);
  }

  return result;
}

function fromApiAssessment(raw: ApiAssessment): Assessment {
  return {
    id: String(raw._id ?? raw.id ?? ''),
    age: Number(raw.age ?? 0),
    sex: String(raw.sex ?? 'prefer_not_to_say'),
    heightCm: raw.heightCm == null ? undefined : Number(raw.heightCm),
    weightKg: raw.weightKg == null ? undefined : Number(raw.weightKg),
    bmi: raw.bmi == null ? undefined : Number(raw.bmi),
    heartRate: Number(raw.heartRate ?? 0),
    bloodPressureSystolic: Number(raw.bloodPressureSystolic ?? 0),
    bloodPressureDiastolic: Number(raw.bloodPressureDiastolic ?? 0),
    cigarettesPerDay:
      raw.cigarettesPerDay == null ? 0 : Number(raw.cigarettesPerDay),
    yearsSmoking:
      raw.smokingDurationYears == null
        ? 0
        : Number(raw.smokingDurationYears),
    smokingStatus:
      raw.smokingStatus == null ? undefined : String(raw.smokingStatus),
    smokingStartAge:
      raw.smokingStartAge == null ? undefined : Number(raw.smokingStartAge),
    fev1Ml: raw.fev1Ml == null ? undefined : Number(raw.fev1Ml),
    fvcMl: raw.fvcMl == null ? undefined : Number(raw.fvcMl),
    fev1Fvc: raw.fev1Fvc == null ? undefined : Number(raw.fev1Fvc),
    pefMlS: raw.pefMlS == null ? undefined : Number(raw.pefMlS),
    totalCholesterol:
      raw.totalCholesterol == null
        ? undefined
        : Number(raw.totalCholesterol),
    spo2: raw.spo2 == null ? undefined : Number(raw.spo2),
    previousQuitAttempts: Number(raw.previousQuitAttempts ?? 0),
    motivationLevel: Number(raw.motivationLevel ?? 5),
    timestamp: String(
      raw.timestamp ?? raw.createdAt ?? new Date().toISOString()
    ),
    isBaseline: Boolean(raw.isBaseline),
    healthScore:
      raw.healthScoreSource === 'ml' && raw.healthImpactScore != null
        ? Number(raw.healthImpactScore)
        : null,
    healthScoreSource:
      raw.healthScoreSource === 'ml' && raw.healthImpactScore != null
        ? 'ml'
        : 'pending',
    healthImpactCategory:
      raw.healthImpactCategory == null
        ? null
        : String(raw.healthImpactCategory),
    deviceReadingSource:
      raw.deviceReadingSource === 'ESP32' ||
      raw.deviceReadingSource === 'manual'
        ? raw.deviceReadingSource
        : undefined,
    notes: raw.notes == null ? undefined : String(raw.notes),
  };
}

function toApiAssessment(data: AssessmentInput): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    age: data.age,
    sex: data.sex,
    heightCm: data.heightCm,
    weightKg: data.weightKg,
    bmi: data.bmi,
    smokingStatus: data.smokingStatus ?? 'unknown',
    smokingDurationYears: data.yearsSmoking,
    previousQuitAttempts: data.previousQuitAttempts,
    motivationLevel: data.motivationLevel,
    heartRate: data.heartRate,
    bloodPressureSystolic: data.bloodPressureSystolic,
    bloodPressureDiastolic: data.bloodPressureDiastolic,
    fev1Ml: data.fev1Ml,
    fvcMl: data.fvcMl,
    fev1Fvc: data.fev1Fvc,
    pefMlS: data.pefMlS,
    totalCholesterol: data.totalCholesterol,
    spo2: data.spo2,
    deviceReadingSource: data.deviceReadingSource,
    notes: data.notes,
  };

  if (
    data.smokingStatus !== 'not_current' &&
    data.smokingStatus !== 'unknown' &&
    data.cigarettesPerDay != null
  ) {
    payload.cigarettesPerDay = data.cigarettesPerDay;
  }

  if (data.smokingStartAge != null) {
    payload.smokingStartAge = data.smokingStartAge;
  }

  return payload;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  const refreshAssessments = useCallback(async (): Promise<Assessment[]> => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setAssessments([]);
      return [];
    }

    const result = await apiRequest<{ assessments: ApiAssessment[] }>(
      '/assessments?limit=100'
    );

    const mapped = (result.assessments ?? [])
      .map(fromApiAssessment)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

    setAssessments(mapped);
    return mapped;
  }, []);

  // Restore the session before protected pages decide whether to redirect.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const token = localStorage.getItem(TOKEN_KEY);

        if (!token) {
          setUser(null);
          return;
        }

        try {
          const result = await apiRequest<{ user?: ApiUser }>('/auth/me');

          if (result.user && !cancelled) {
            const profile = toUserProfile(result.user);
            setUser(profile);
            localStorage.setItem(USER_KEY, JSON.stringify(profile));
          } else if (!cancelled) {
            setUser(null);
          }
        } catch (error) {
          console.error('Could not restore BreathFree session:', error);

          // A 401 means the token is invalid/expired. Clear it rather than
          // repeatedly attempting to use it. For network/server failures,
          // preserve the cached profile so a temporary outage is recoverable.
          if (error instanceof ApiRequestError && error.status === 401) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            if (!cancelled) setUser(null);
          } else {
            const storedUser = localStorage.getItem(USER_KEY);
            if (storedUser && !cancelled) {
              try {
                setUser(JSON.parse(storedUser) as UserProfile);
              } catch {
                localStorage.removeItem(USER_KEY);
                if (!cancelled) setUser(null);
              }
            } else if (!cancelled) {
              setUser(null);
            }
          }
        }
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      if (authReady && !user) setAssessments([]);
      return;
    }

    let cancelled = false;

    refreshAssessments().catch((error) => {
      if (!cancelled) {
        console.error('Could not load saved assessments:', error);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, refreshAssessments]);

  const signup = async (
    email: string,
    password: string,
    name: string
  ): Promise<boolean> => {
    try {
      const result = await apiRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!result.token || !result.user) {
        throw new Error(result.message ?? 'Registration response was incomplete.');
      }

      const profile = toUserProfile(result.user);
      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
      setAssessments([]);
      setUser(profile);
      setAuthReady(true);
      return true;
    } catch (error) {
      console.error('BreathFree registration failed:', error);
      return false;
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const result = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!result.token || !result.user) {
        throw new Error(result.message ?? 'Login response was incomplete.');
      }

      const profile = toUserProfile(result.user);
      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
      setAssessments([]);
      setUser(profile);
      setAuthReady(true);
      return true;
    } catch (error) {
      console.error('BreathFree login failed:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setAssessments([]);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  const getAllAssessments = (): Assessment[] => assessments;

  const saveAssessment = async (
    data: AssessmentInput
  ): Promise<Assessment> => {
    if (!user) throw new Error('Not logged in');

    const result = await apiRequest<{ assessment: ApiAssessment }>(
      '/assessments',
      {
        method: 'POST',
        body: JSON.stringify(toApiAssessment(data)),
      }
    );

    const saved = fromApiAssessment(result.assessment);
    setAssessments((current) =>
      [saved, ...current.filter((item) => item.id !== saved.id)].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
    );

    return saved;
  };

  const getLatestAssessment = (): Assessment | null =>
    assessments.length ? assessments[0] : null;

  const getBaselineAssessment = (): Assessment | null =>
    assessments.find((item) => item.isBaseline) ?? null;

  const deleteAssessment = async (id: string): Promise<void> => {
    if (!user) throw new Error('Not logged in');

    await apiRequest<{ message?: string }>(
      `/assessments/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );

    setAssessments((current) => current.filter((item) => item.id !== id));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        login,
        signup,
        logout,
        saveAssessment,
        getAllAssessments,
        getLatestAssessment,
        getBaselineAssessment,
        refreshAssessments,
        deleteAssessment,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
