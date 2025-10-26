import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";

const Goals = () => {
  const [user, setUser] = useState<any>(null);
  const [targetMinutesPerDay, setTargetMinutesPerDay] = useState<string>("");
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState<string>("");
  const [goalId, setGoalId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        loadGoals(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        loadGoals(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadGoals = async (userId: string) => {
    const { data, error } = await supabase
      .from("user_goals")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setGoalId(data.id);
      setTargetMinutesPerDay(data.target_minutes_per_day?.toString() || "");
      setTargetDaysPerWeek(data.target_days_per_week?.toString() || "");
    }
  };

  const handleSaveGoals = async () => {
    if (!targetMinutesPerDay && !targetDaysPerWeek) {
      toast.error("Please set at least one goal!");
      return;
    }

    try {
      const goalData = {
        user_id: user?.id,
        target_minutes_per_day: targetMinutesPerDay ? parseInt(targetMinutesPerDay) : null,
        target_days_per_week: targetDaysPerWeek ? parseInt(targetDaysPerWeek) : null,
      };

      if (goalId) {
        const { error } = await supabase
          .from("user_goals")
          .update(goalData)
          .eq("id", goalId);

        if (error) throw error;
        toast.success("Goals updated successfully! 🎯");
      } else {
        const { data, error } = await supabase
          .from("user_goals")
          .insert(goalData)
          .select()
          .single();

        if (error) throw error;
        if (data) setGoalId(data.id);
        toast.success("Goals set successfully! 🎯");
      }
    } catch (error: any) {
      toast.error("Error saving goals: " + error.message);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Button
          variant="outline"
          onClick={() => navigate("/meditate")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <Card className="w-full max-w-lg shadow-soft">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold bg-clip-text text-transparent gradient-primary">
            Your Goals
          </CardTitle>
          <CardDescription>
            Set your meditation goals and track your progress
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="minutes">Daily Minutes Goal</Label>
              <Input
                id="minutes"
                type="number"
                placeholder="e.g., 10"
                value={targetMinutesPerDay}
                onChange={(e) => setTargetMinutesPerDay(e.target.value)}
                min="1"
              />
              <p className="text-sm text-muted-foreground">
                How many minutes per day do you want to meditate?
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="days">Weekly Days Goal</Label>
              <Input
                id="days"
                type="number"
                placeholder="e.g., 5"
                value={targetDaysPerWeek}
                onChange={(e) => setTargetDaysPerWeek(e.target.value)}
                min="1"
                max="7"
              />
              <p className="text-sm text-muted-foreground">
                How many days per week do you want to meditate?
              </p>
            </div>
          </div>

          <Button
            onClick={handleSaveGoals}
            className="w-full gradient-primary gap-2"
            size="lg"
          >
            <Save className="h-5 w-5" />
            Save Goals
          </Button>

          {(targetMinutesPerDay || targetDaysPerWeek) && (
            <div className="p-4 border rounded-lg bg-accent/50">
              <h3 className="font-semibold mb-2">Your Current Goals:</h3>
              <ul className="space-y-1 text-sm">
                {targetMinutesPerDay && (
                  <li>🎯 Meditate {targetMinutesPerDay} minutes per day</li>
                )}
                {targetDaysPerWeek && (
                  <li>📅 Meditate {targetDaysPerWeek} days per week</li>
                )}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Goals;
