import { createContext, useContext, useState, useEffect, useCallback, ReactNode, Dispatch, SetStateAction } from 'react';
import API from '../services/api';
import { User, Project, Bug } from '../types';
import { getStoredUser, removeStoredUser } from '../utils/localStorage';

interface BugContextType {
  bugs: Bug[];
  projects: Project[];
  users: User[];
  loading: boolean;
  user: User | null;
  setUser: Dispatch<SetStateAction<User | null>>;
  addBug: (bugData: any) => Promise<Bug>;
  updateBug: (id: string, bugData: any) => Promise<{ success: boolean; data?: Bug; error?: any }>;
  deleteBug: (id: string) => Promise<{ success: boolean; message?: string }>;
  fetchData: () => Promise<void>;
  logout: () => void;
  updateProject: (projectId: string, updatedData: any) => Promise<Project | null>;
  archiveProject: (projectId: string) => Promise<Project | null>;
  bugId: string | undefined;
  setBugId: Dispatch<SetStateAction<string | undefined>>;
}

const BugContext = createContext<BugContextType | undefined>(undefined);

export const BugProvider = ({ children }: { children: ReactNode }) => {
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [bugId, setBugId] = useState<string | undefined>();
  const [user, setUser] = useState<User | null>(() => getStoredUser());

  const fetchData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const results = await Promise.allSettled([
        API.get('/bugs'),
        API.get('/projects'),
        API.get('/users'),
      ]);

      // 1. Process Bugs
      if (results[0].status === 'fulfilled') {
        setBugs(Array.isArray(results[0].value.data) ? results[0].value.data : []);
      } else {
        console.error("Bugs Fetch Failed:", results[0].reason);
      }

      // 2. Process Projects
      if (results[1].status === 'fulfilled') {
        setProjects(Array.isArray(results[1].value.data) ? results[1].value.data : []);
      } else {
        console.error("Projects Fetch Failed:", results[1].reason);
      }

      // 3. Process Users
      if (results[2].status === 'fulfilled') {
        setUsers(Array.isArray(results[2].value.data) ? results[2].value.data : []);
      } else {
        console.error("Users Fetch Failed (endpoint may not be loaded yet):", results[2].reason);
      }

    } catch (err) {
      console.error("General Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user, fetchData]);

  const addBug = async (bugData: any): Promise<Bug> => {
    try {
      const { data } = await API.post<Bug>('/bugs', bugData);
      setBugs((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      throw err;
    }
  };

  const updateBug = async (id: string, bugData: any): Promise<{ success: boolean; data?: Bug; error?: any }> => {
    try {
      let data: Bug;
      if (bugData.status && Object.keys(bugData).length === 1) {
        const response = await API.patch<Bug>(`/bugs/${id}`, { status: bugData.status });
        data = response.data;
      } else {
        const response = await API.post<Bug>(`/bugs/${id}`, bugData);
        data = response.data;
      }
      setBugs((prev) => prev.map((bug) => (bug._id === id ? { ...bug, ...data } : bug)));
      return { success: true, data };
    } catch (err) {
      console.error("Failed to update bug:", err);
      return { success: false, error: err };
    }
  };

  const deleteBug = async (id: string): Promise<{ success: boolean; message?: string }> => {
    try {
      await API.delete(`/bugs/${id}`);
      setBugs((prev) => prev.filter((bug) => bug._id !== id));
      return { success: true };
    } catch (err: any) {
      console.error("Failed to delete bug:", err);
      return { success: false, message: err.response?.data?.message || "Failed to delete bug" };
    }
  };

  const updateProject = async (projectId: string, updatedData: any): Promise<Project | null> => {
    try {
      const response = await API.post<Project>(`/projects/${projectId}`, updatedData);
      if (response.status === 200) {
        const updatedProject = response.data;
        setProjects(prevProjects =>
          prevProjects.map(proj =>
            proj._id === projectId ? { ...proj, ...updatedProject } : proj
          )
        );
        return updatedProject;
      }
      return null;
    } catch (err) {
      console.error("Failed to update project:", err);
      return null;
    }
  };

  const archiveProject = async (projectId: string): Promise<Project | null> => {
    return await updateProject(projectId, { status: 'Archived' });
  };

  const logout = () => {
    removeStoredUser();
    setUser(null);
    setBugs([]);
    setProjects([]);
    setUsers([]);
    window.location.href = '/login';
  };

  return (
    <BugContext.Provider value={{
      bugs, projects, users, loading, user, setUser,
      addBug, updateBug, deleteBug, fetchData, logout,
      updateProject, archiveProject, bugId, setBugId
    }}>
      {children}
    </BugContext.Provider>
  );
};

export const useBugs = () => {
  const context = useContext(BugContext);
  if (context === undefined) {
    throw new Error('useBugs must be used within a BugProvider');
  }
  return context;
};
