# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
# pyright: reportMissingImports=false, reportUndefinedVariable=false

from genlayer import *


class LayerPulseArena(gl.Contract):
    admin: Address
    session_name: str
    round_number: u32
    question_set_hash: str
    final_counts_hash: str
    winning_options_hash: str
    leaderboard_hash: str
    finalized: bool
    finalized_at: u64

    def __init__(self, session_name: str, round_number: u32, question_set_hash: str):
        self.admin = gl.message.sender_address
        self.session_name = session_name
        self.round_number = round_number
        self.question_set_hash = question_set_hash
        self.final_counts_hash = ""
        self.winning_options_hash = ""
        self.leaderboard_hash = ""
        self.finalized = False
        self.finalized_at = u64(0)

    def _only_admin(self):
        assert gl.message.sender_address == self.admin, "Only the admin can perform this action"

    @gl.public.view
    def get_session(self) -> str:
        return (
            f"{self.session_name}|round={self.round_number}|"
            f"questions={self.question_set_hash}|finalized={self.finalized}"
        )

    @gl.public.view
    def get_final_proof(self) -> str:
        return (
            f"counts={self.final_counts_hash}|"
            f"winners={self.winning_options_hash}|"
            f"leaderboard={self.leaderboard_hash}|"
            f"finalized_at={self.finalized_at}"
        )

    @gl.public.write
    def update_session(self, session_name: str, round_number: u32, question_set_hash: str):
        self._only_admin()
        assert self.finalized == False, "Session is already finalized"
        self.session_name = session_name
        self.round_number = round_number
        self.question_set_hash = question_set_hash

    @gl.public.write
    def finalize_results(
        self,
        final_counts_hash: str,
        winning_options_hash: str,
        leaderboard_hash: str,
        finalized_at: u64,
    ):
        self._only_admin()
        assert self.finalized == False, "Session is already finalized"
        assert final_counts_hash != "", "Final counts hash is required"
        assert winning_options_hash != "", "Winning options hash is required"
        assert leaderboard_hash != "", "Leaderboard hash is required"

        self.final_counts_hash = final_counts_hash
        self.winning_options_hash = winning_options_hash
        self.leaderboard_hash = leaderboard_hash
        self.finalized_at = finalized_at
        self.finalized = True
