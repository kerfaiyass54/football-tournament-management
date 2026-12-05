from __future__ import annotations
from .agents import DrawAgent, FixtureAgent, RefereeAssignmentAgent, ValidationAgent
from .schemas import DrawRequest, DrawResponse

class TournamentDrawOrchestrator:
    def __init__(self):
        self.draw_agent = DrawAgent()
        self.fixture_agent = FixtureAgent()
        self.referee_agent = RefereeAssignmentAgent()
        self.validation_agent = ValidationAgent()

    def run(self, request: DrawRequest) -> DrawResponse:
        groups = self.draw_agent.run(request)
        rounds = self.fixture_agent.run(request, groups)
        fixtures = self.referee_agent.assign(rounds, request)
        validation = self.validation_agent.validate(groups, fixtures)
        if not validation["valid"]:
            raise ValueError("; ".join(validation["issues"]))
        return DrawResponse(
            seed=request.seed, groups=groups, fixtures=fixtures,
            validation=validation,
            agentTrace=[self.draw_agent.name, self.fixture_agent.name,
                        self.referee_agent.name, self.validation_agent.name],
        )
