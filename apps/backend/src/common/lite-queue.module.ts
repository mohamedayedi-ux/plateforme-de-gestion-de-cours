import { Module, DynamicModule, Global, Injectable } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bull';

@Injectable()
export class LiteQueueRegistry {
    private handlers = new Map<string, (data: any) => Promise<void>>();

    registerHandler(queueName: string, jobName: string, handler: (data: any) => Promise<void>) {
        const key = `${queueName}:${jobName}`;
        console.log(`[LiteQueue] Registered handler for ${key}`);
        this.handlers.set(key, handler);
    }

    async execute(queueName: string, jobName: string, data: any) {
        const key = `${queueName}:${jobName}`;
        const handler = this.handlers.get(key);

        if (handler) {
            console.log(`[LiteQueue] Executing job ${key} with data:`, data);
            // Run in next tick to avoid blocking the main flow
            setImmediate(async () => {
                try {
                    console.log(`[LiteQueue] Handler starting for ${key}`);
                    await handler(data);
                    console.log(`[LiteQueue] Handler finished for ${key}`);
                } catch (error) {
                    console.error(`[LiteQueue] Job ${key} failed:`, error);
                }
            });
        } else {
            console.warn(`[LiteQueue] No handler registered for ${key}`);
        }
    }
}

export class MockQueue {
    constructor(private queueName: string, private registry: LiteQueueRegistry) { }

    async add(name: string, data: any) {
        // In Bull, if you call add(data), name is actually the data and 'default' is the job name
        // but here we often use add('job-name', data)
        let jobName = 'default';
        let jobData = data;

        if (typeof name === 'string' && data !== undefined) {
            jobName = name;
        } else {
            jobData = name;
        }

        this.registry.execute(this.queueName, jobName, jobData);
        return { id: `lite-job-${Date.now()}`, data: jobData };
    }

    async process() { }
    async on() { return this; }
}

@Global()
@Module({
    providers: [LiteQueueRegistry],
    exports: [LiteQueueRegistry],
})
export class LiteQueueModule {
    static registerQueues(names: string[]): DynamicModule {
        const providers = names.map(name => ({
            provide: getQueueToken(name),
            useFactory: (registry: LiteQueueRegistry) => new MockQueue(name, registry),
            inject: [LiteQueueRegistry],
        }));

        return {
            module: LiteQueueModule,
            providers: providers,
            exports: providers,
        };
    }
}
