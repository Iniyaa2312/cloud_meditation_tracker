import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Brain, Target, TrendingUp, Sparkles } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent gradient-primary animate-breathe">
            Mindful Moments
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Track your meditation journey, build streaks, and discover inner peace
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="p-6 rounded-lg bg-card shadow-soft">
            <Brain className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Simple Timer</h3>
            <p className="text-sm text-muted-foreground">
              Easy-to-use meditation timer with breathing animations
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card shadow-soft">
            <Target className="h-12 w-12 text-secondary mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Track Progress</h3>
            <p className="text-sm text-muted-foreground">
              Monitor your meditation sessions and build daily streaks
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card shadow-soft">
            <TrendingUp className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Visual Insights</h3>
            <p className="text-sm text-muted-foreground">
              View beautiful charts of your meditation journey
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          <Button
            size="lg"
            className="gradient-primary gap-2 text-lg px-8"
            onClick={() => navigate("/auth")}
          >
            <Sparkles className="h-5 w-5" />
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
