import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudyModePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Study Mode</h1>
                <p className="text-muted-foreground">Révisez avec des cartes flash générées automatiquement</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Mode Révision</CardTitle>
                </CardHeader>
                <CardContent className="h-[600px] flex items-center justify-center bg-muted/30">
                    <div className="text-center text-muted-foreground">
                        <p className="text-lg">Fonctionnalité Study Mode (Flashcards)</p>
                        <p className="text-sm mt-2">
                            Cette page affichera des cartes flash interactives basées sur les résumés
                        </p>
                        <p className="text-sm">
                            Avec animations flip (Framer Motion) et tracking de progression
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
