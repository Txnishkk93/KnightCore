'use client';

import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Move {
  moveNumber: number;
  san: string;
  timestamp: string;
  user?: {
    username: string;
  };
}

interface MoveHistoryProps {
  moves: Move[];
  onMoveSelect?: (moveNumber: number) => void;
  selectedMoveNumber?: number;
}

export function MoveHistory({
  moves,
  onMoveSelect,
  selectedMoveNumber,
}: MoveHistoryProps) {
  // Group moves in pairs (white, black)
  const groupedMoves = [];
  for (let i = 0; i < moves.length; i += 2) {
    groupedMoves.push({
      moveNumber: Math.floor(i / 2) + 1,
      whiteMove: moves[i],
      blackMove: moves[i + 1],
    });
  }

  return (
    <Card className="p-4">
      <h3 className="font-semibold mb-3">Move History</h3>
      <ScrollArea className="h-64">
        <div className="pr-4">
          {groupedMoves.length === 0 ? (
            <p className="text-sm text-muted-foreground">No moves yet</p>
          ) : (
            <div className="space-y-1">
              {groupedMoves.map((group) => (
                <div key={group.moveNumber} className="flex gap-2 text-sm font-mono">
                  <span className="w-8 text-muted-foreground">{group.moveNumber}.</span>
                  <button
                    onClick={() => onMoveSelect?.(group.whiteMove.moveNumber)}
                    className={`flex-1 text-left px-2 py-1 rounded transition-colors ${
                      selectedMoveNumber === group.whiteMove.moveNumber
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    {group.whiteMove.san}
                  </button>
                  {group.blackMove && (
                    <button
                      onClick={() => onMoveSelect?.(group.blackMove.moveNumber)}
                      className={`flex-1 text-left px-2 py-1 rounded transition-colors ${
                        selectedMoveNumber === group.blackMove.moveNumber
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      {group.blackMove.san}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
