import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Play, Pause, RotateCcw, LogOut, BarChart3, Target } from "lucide-react";

const Meditate = () => {
  const [user, setUser] = useState<any>(null);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [meditationType, setMeditationType] = useState("mindfulness");
  const [guidedSessions, setGuidedSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<string>("");
  const [notes, setNotes] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    // Fetch guided sessions
    const fetchGuidedSessions = async () => {
      const { data } = await supabase
        .from("guided_sessions")
        .select("*")
        .order("duration");
      
      if (data) setGuidedSessions(data);
    };

    fetchGuidedSessions();
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  
  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
  };

  const handleLoadSession = (sessionId: string) => {
    const session = guidedSessions.find(s => s.id === sessionId);
    if (session) {
      setTime(0);
      setIsRunning(false);
      setSelectedSession(sessionId);
      setMeditationType(session.meditation_type);
      toast.success(`Loaded: ${session.title} (${formatTime(session.duration)})`);
    }
  };

  const handleSave = async () => {
    if (time === 0) {
      toast.error("Please meditate for at least 1 second before saving!");
      return;
    }

    try {
      const { error } = await supabase
        .from("meditation_sessions")
        .insert([{
          user_id: user?.id,
          duration: time,
          session_date: new Date().toISOString().split('T')[0],
          meditation_type: meditationType as any,
          notes: notes || null,
          guided_session_id: selectedSession || null
        }]);

      if (error) throw error;

      toast.success(`Session saved! ${formatTime(time)} of ${meditationType} 🧘`);
      handleReset();
      setNotes("");
    } catch (error: any) {
      toast.error("Error saving session: " + error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4 flex gap-2">
        <Button
          variant="outline"
          onClick={() => navigate("/goals")}
          className="gap-2"
        >
          <Target className="h-4 w-4" />
          Goals
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate("/dashboard")}
          className="gap-2"
        >
          <BarChart3 className="h-4 w-4" />
          Dashboard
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

      <Card className="w-full max-w-lg shadow-soft">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold bg-clip-text text-transparent gradient-primary">
            Meditation Timer
          </CardTitle>
          <CardDescription>
            Find your inner peace, one breath at a time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Guided Session</Label>
              <Select value={selectedSession} onValueChange={handleLoadSession}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a guided session (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {guidedSessions.map((session) => (
                    <SelectItem key={session.id} value={session.id}>
                      {session.title} - {formatTime(session.duration)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Meditation Type</Label>
              <Select value={meditationType} onValueChange={setMeditationType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mindfulness">Mindfulness</SelectItem>
                  <SelectItem value="breathing">Breathing</SelectItem>
                  <SelectItem value="body_scan">Body Scan</SelectItem>
                  <SelectItem value="loving_kindness">Loving-Kindness</SelectItem>
                  <SelectItem value="guided">Guided</SelectItem>
                  <SelectItem value="unguided">Unguided</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="relative">
              <div className={`w-64 h-64 rounded-full gradient-primary flex items-center justify-center shadow-soft ${isRunning ? 'animate-breathe' : ''}`}>
                <div className="w-56 h-56 rounded-full bg-card flex items-center justify-center">
                  <span className="text-6xl font-bold text-primary">
                    {formatTime(time)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Session Notes (optional)</Label>
            <Textarea
              placeholder="How did this session feel? Any insights?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              {!isRunning ? (
                <Button
                  onClick={handleStart}
                  className="flex-1 gradient-primary gap-2"
                  size="lg"
                >
                  <Play className="h-5 w-5" />
                  Start
                </Button>
              ) : (
                <Button
                  onClick={handlePause}
                  variant="secondary"
                  className="flex-1 gap-2"
                  size="lg"
                >
                  <Pause className="h-5 w-5" />
                  Pause
                </Button>
              )}
              <Button
                onClick={handleReset}
                variant="outline"
                className="flex-1 gap-2"
                size="lg"
              >
                <RotateCcw className="h-5 w-5" />
                Reset
              </Button>
            </div>
            <Button
              onClick={handleSave}
              variant="default"
              className="w-full gradient-primary"
              size="lg"
              disabled={time === 0}
            >
              Save Session
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Meditate;