import {test,expect} from '@playwright/test';
import {aiWorkflow} from '../../src/data.mjs';
test('sekcja pracy z agentami AI',async({page})=>{await page.goto('/');const s=page.locator('#praca-z-ai');await expect(s).toHaveCount(1);await expect(s.locator('.ai-steps li')).toHaveCount(aiWorkflow.steps.length);await expect(s).toContainText('Kanban');await expect(s.locator('.ai-steps svg')).toHaveCount(aiWorkflow.steps.length);});
