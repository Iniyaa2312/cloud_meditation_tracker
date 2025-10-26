import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, LogOut, Flame, Clock, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";

interface Session {
  id: string;
  duration: number;
  session_date: string;
  created_at: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        fetchSessions(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        fetchSessions(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchSessions = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("meditation_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("session_date", { ascending: false });

      if (error) throw error;
      setSessions(data || []);
    } catch (error: any) {
      toast.error("Error loading sessions: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStreak = () => {
    if (sessions.length === 0) return 0;
    
    const sortedDates = [...new Set(sessions.map(s => s.session_date))].sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];
      
      if (sortedDates[i] === expectedDateStr) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getTotalTime = () => {
    return sessions.reduce((total, session) => total + session.duration, 0);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getChartData = () => {
    const dateMap = new Map<string, number>();
    
    sessions.forEach(session => {
      const date = new Date(session.session_date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      dateMap.set(date, (dateMap.get(date) || 0) + session.duration / 60);
    });

    return Array.from(dateMap.entries())
      .map(([date, minutes]) => ({ date, minutes: Math.round(minutes) }))
      .reverse()
      .slice(0, 7);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const totalMinutes = Math.floor(getTotalTime() / 60);
  const streak = calculateStreak();
  const chartData = getChartData();

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => navigate("/meditate")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Timer
          </Button>
          <Button
            variant="outline"
            onClick={handleSignOut}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-3xl font-bold bg-clip-text text-transparent gradient-primary">
              Your Journey
            </CardTitle>
            <CardDescription>
              Track your meditation progress and build consistency
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-soft">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Current Streak</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">{streak}</p>
              <p className="text-sm text-muted-foreground">
                {streak === 1 ? "day" : "days"} in a row
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-secondary" />
                <CardTitle className="text-lg">Total Time</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-secondary">{totalMinutes}</p>
              <p className="text-sm text-muted-foreground">minutes meditated</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Total Sessions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-accent">{sessions.length}</p>
              <p className="text-sm text-muted-foreground">
                meditation {sessions.length === 1 ? "session" : "sessions"}
              </p>
            </CardContent>
          </Card>
        </div>

        {chartData.length > 0 && (
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Last 7 Days</CardTitle>
              <CardDescription>Your meditation activity over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {sessions.length === 0 && (
          <Card className="shadow-soft">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                No sessions yet. Start your first meditation to begin tracking your progress!
              </p>
              <Button
                onClick={() => navigate("/meditate")}
                className="mt-4 gradient-primary"
              >
                Start Meditating
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;