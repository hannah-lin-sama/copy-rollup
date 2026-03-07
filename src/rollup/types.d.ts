import type * as estree from 'estree';

declare module 'estree' {
	export interface Decorator extends estree.BaseNode {
		type: 'Decorator';
		expression: estree.Expression;
	}
	interface PropertyDefinition {
		decorators: estree.Decorator[];
	}
	interface MethodDefinition {
		decorators: estree.Decorator[];
	}
	interface BaseClass {
		decorators: estree.Decorator[];
	}
}

export const VERSION: string;

// utils
type NullValue = null | undefined | void;
type MaybeArray<T> = T | T[];
type MaybePromise<T> = T | Promise<T>;

type PartialNull<T> = {
	[P in keyof T]: T[P] | null;
};

export interface RollupError extends RollupLog {
	name?: string | undefined;
	stack?: string | undefined;
	watchFiles?: string[] | undefined;
}

export interface RollupLog {
	binding?: string | undefined;
	cause?: unknown | undefined;
	code?: string | undefined;
	exporter?: string | undefined;
	frame?: string | undefined;
	hook?: string | undefined;
	id?: string | undefined;
	ids?: string[] | undefined;
	loc?: {
		column: number;
		file?: string | undefined;
		line: number;
	};
	message: string;
	meta?: any | undefined;
	names?: string[] | undefined;
	plugin?: string | undefined;
	pluginCode?: unknown | undefined;
	pos?: number | undefined;
	reexporter?: string | undefined;
	stack?: string | undefined;
	url?: string | undefined;
}

export type LogLevel = 'warn' | 'info' | 'debug';
export type LogLevelOption = LogLevel | 'silent';

export type SourceMapSegment =
	| [number]
	| [number, number, number, number]
	| [number, number, number, number, number];

export interface ExistingDecodedSourceMap {
	file?: string | undefined;
	readonly mappings: SourceMapSegment[][];
	names: string[];
	sourceRoot?: string | undefined;
	sources: string[];
	sourcesContent?: string[] | undefined;
	version: number;
	x_google_ignoreList?: number[] | undefined;
}

export interface ExistingRawSourceMap {
	file?: string | undefined;
	mappings: string;
	names: string[];
	sourceRoot?: string | undefined;
	sources: string[];
	sourcesContent?: string[] | undefined;
	version: number;
	x_google_ignoreList?: number[] | undefined;
}

export type DecodedSourceMapOrMissing =
	| {
			missing: true;
			plugin: string;
	  }
	| (ExistingDecodedSourceMap & { missing?: false | undefined });

export interface SourceMap {
	file: string;
	mappings: string;
	names: string[];
	sources: string[];
	sourcesContent?: string[] | undefined;
	version: number;
	debugId?: string | undefined;
	toString(): string;
	toUrl(): string;
}

export type SourceMapInput = ExistingRawSourceMap | string | null | { mappings: '' };

interface ModuleOptions {
	// 模块属性
	attributes: Record<string, string>;
	// 插件自定义元数据（插件间共享数据）
	meta: CustomPluginOptions;
	// 模块级副作用控制（Tree Shaking 核心）
	moduleSideEffects: boolean | 'no-treeshake';
	// 合成命名导出（兼容 CommonJS/默认导出）
	syntheticNamedExports: boolean | string;
}

export interface SourceDescription extends Partial<PartialNull<ModuleOptions>> {
	ast?: ProgramNode | undefined;
	code: string;
	map?: SourceMapInput | undefined;
}

export interface TransformModuleJSON {
	ast?: ProgramNode | undefined;
	code: string;
	safeVariableNames: Record<string, string> | null;
	// note if plugins use new this.cache to opt-out auto transform cache
	customTransformCache: boolean;
	originalCode: string;
	originalSourcemap: ExistingDecodedSourceMap | null;
	sourcemapChain: DecodedSourceMapOrMissing[];
	transformDependencies: string[];
}

export interface ModuleJSON extends TransformModuleJSON, ModuleOptions {
	safeVariableNames: Record<string, string> | null;
	ast: ProgramNode;
	dependencies: string[];
	id: string;
	resolvedIds: ResolvedIdMap;
	transformFiles: EmittedFile[] | undefined;
}

export interface PluginCache {
	delete(id: string): boolean;
	get<T = any>(id: string): T;
	has(id: string): boolean;
	set<T = any>(id: string, value: T): void;
}

export type LoggingFunction = (log: RollupLog | string | (() => RollupLog | string)) => void;

export interface MinimalPluginContext {
	debug: LoggingFunction;
	error: (error: RollupError | string) => never;
	info: LoggingFunction;
	meta: PluginContextMeta;
	warn: LoggingFunction;
}

// 可注入的资源文件（非模块）
export interface EmittedAsset {
	fileName?: string | undefined; // 资源文件的输出路径（相对于输出目录）
	name?: string | undefined; // 资源文件的名称（可选，用于生成代码引用）
	needsCodeReference?: boolean | undefined; // 是否需要在代码中引用该资源（如 <script src="...">）	
	originalFileName?: string | null | undefined; // 资源文件的原始路径（绝对路径）
	source?: string | Uint8Array | undefined; // 资源文件的原始内容（字符串或二进制）
	type: 'asset';
}

// 可注入的代码块（模块）
export interface EmittedChunk {
	fileName?: string | undefined; // 代码块的输出路径（相对于输出目录）
	id: string; // 代码块的唯一ID（绝对路径）
	implicitlyLoadedAfterOneOf?: string[] | undefined; // 隐式加载依赖（高级）
	importer?: string | undefined; // 引用当前模块的模块ID（反向依赖）
	name?: string | undefined; // 代码块的名称（可选，用于生成代码引用）
	preserveSignature?: PreserveEntrySignaturesOption | undefined; // 保留函数签名（Tree Shaking 核心）
	type: 'chunk';
}
// 可注入的预构建代码块（模块）
export interface EmittedPrebuiltChunk {
	code: string; // 预构建代码块的原始代码（字符串）
	exports?: string[] | undefined; // 预构建代码块导出的名称（可选，用于 Tree Shaking）
	fileName: string; // 预构建代码块的输出路径（相对于输出目录）
	map?: SourceMap | undefined; // 预构建代码块的源映射（可选，用于调试）
	sourcemapFileName?: string | undefined; // 预构建代码块源映射的输出路径（相对于输出目录）
	type: 'prebuilt-chunk';
}

// EmittedFile = 「可注入的资源文件」 + 「可注入的代码块」 + 「可注入的预构建代码块」
export type EmittedFile = EmittedAsset | EmittedChunk | EmittedPrebuiltChunk;

export type EmitFile = (emittedFile: EmittedFile) => string;

export interface ModuleInfo extends ModuleOptions {
	ast: ProgramNode | null; // 模块的抽象语法树（AST）
	code: string | null; // 模块处理后的代码（插件转换后）
	dynamicImporters: readonly string[]; // 动态导入当前模块的模块ID（import()）
	dynamicallyImportedIdResolutions: readonly ResolvedId[]; // 动态导入模块的解析详情
	dynamicallyImportedIds: readonly string[]; // 当前模块动态导入的模块ID
	exportedBindings: Record<string, string[]> | null; // 导出名对应的变量名（解决重命名）
	exports: string[] | null; // 当前模块的所有导出名称
	safeVariableNames: Record<string, string> | null; // 安全变量名（避免冲突）
	hasDefaultExport: boolean | null; // 是否有默认导出
	id: string; // 模块唯一ID（绝对路径/裸模块名）
	implicitlyLoadedAfterOneOf: readonly string[]; // 隐式加载依赖（高级）
	implicitlyLoadedBefore: readonly string[]; // 隐式被依赖（高级）
	importedIdResolutions: readonly ResolvedId[]; // 导入模块的解析详情（路径/是否外部）
	importedIds: readonly string[]; // 当前模块导入的所有模块ID
	importers: readonly string[]; // 引用当前模块的所有模块ID（反向依赖）
	isEntry: boolean;  // 是否是入口模块
	isExternal: boolean;  // 是否是外部依赖（如external配置的模块）
	isIncluded: boolean | null; // 是否被包含在最终产物中
}

export type GetModuleInfo = (moduleId: string) => ModuleInfo | null;

// eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style -- this is an interface so that it can be extended by plugins
export interface CustomPluginOptions {
	[plugin: string]: any;
}

type LoggingFunctionWithPosition = (
	log: RollupLog | string | (() => RollupLog | string),
	pos?: number | { column: number; line: number }
) => void;

export type ParseAst = (
	input: string,
	options?: { allowReturnOutsideFunction?: boolean; jsx?: boolean }
) => ProgramNode;

// declare AbortSignal here for environments without DOM lib or @types/node
declare global {
	// eslint-disable-next-line @typescript-eslint/no-empty-object-type
	interface AbortSignal {}
}

export type ParseAstAsync = (
	input: string,
	options?: { allowReturnOutsideFunction?: boolean; jsx?: boolean; signal?: AbortSignal }
) => Promise<ProgramNode>;

// 全量辅助方法
export interface PluginContext extends MinimalPluginContext {
	// 添加监听文件，触发 Watch 模式下的重新构建
	addWatchFile: (id: string) => void;
	// 插件缓存，用于存储模块信息、依赖关系等
	cache: PluginCache;
	// 打印调试信息
	debug: LoggingFunction;
	// 生成文件到输出目录
	emitFile: EmitFile;
	// 打印错误信息并终止构建
	error: (error: RollupError | string) => never;
	// 文件系统操作模块，用于读取/写入文件
	fs: RollupFsModule;
	// 获取模块对应的文件名
	getFileName: (fileReferenceId: string) => string;
	// 获取所有已加载模块的ID
	getModuleIds: () => IterableIterator<string>;
	// 获取模块信息
	getModuleInfo: GetModuleInfo;
	// 获取当前监听的文件列表
	getWatchFiles: () => string[];
	// 打印一般信息
	info: LoggingFunction;
	// 自定义模块内容加载
	load: (
		options: { id: string; resolveDependencies?: boolean } & Partial<PartialNull<ModuleOptions>>
	) => Promise<ModuleInfo>;
	// 解析模块代码为 AST
	parse: ParseAst;
	// 解析模块路径，返回解析后的模块ID或null
	resolve: (
		source: string, // 模块路径
		importer?: string, // 导入当前模块的模块ID（可选）
		options?: {
			importerAttributes?: Record<string, string>; // 导入当前模块的属性（如type="module"）
			attributes?: Record<string, string>; // 模块的属性（如type="module"）
			custom?: CustomPluginOptions; // 自定义插件选项（插件间通信）
			isEntry?: boolean; // 是否是入口模块
			skipSelf?: boolean; // 是否跳过当前模块自身的解析（递归调用时）
		}
	) => Promise<ResolvedId | null>;
	// 设置资产（非模块）的原始内容
	setAssetSource: (assetReferenceId: string, source: string | Uint8Array) => void;
	// 打印警告信息
	warn: LoggingFunction;
}

export interface PluginContextMeta {
	rollupVersion: string;
	watchMode: boolean;
}

export type StringOrRegExp = string | RegExp;

export type StringFilter<Value = StringOrRegExp> =
	| MaybeArray<Value>
	| {
			include?: MaybeArray<Value> | undefined;
			exclude?: MaybeArray<Value> | undefined;
	  };

export interface HookFilter {
	id?: StringFilter | undefined;
	code?: StringFilter | undefined;
}

export interface ResolvedId extends ModuleOptions {
	external: boolean | 'absolute';
	id: string;
	resolvedBy: string;
}

export type ResolvedIdMap = Record<string, ResolvedId>;

export interface PartialResolvedId extends Partial<PartialNull<ModuleOptions>> {
	external?: boolean | 'absolute' | 'relative' | undefined;
	id: string;
	resolvedBy?: string | undefined;
}

export type ResolveIdResult = string | NullValue | false | PartialResolvedId;

export type ResolveIdResultWithoutNullValue = string | false | PartialResolvedId;

export type ResolveIdHook = (
	this: PluginContext,
	source: string,
	importer: string | undefined,
	options: {
		attributes: Record<string, string>;
		custom?: CustomPluginOptions;
		importerAttributes?: Record<string, string> | undefined;
		isEntry: boolean;
	}
) => ResolveIdResult;

export type ShouldTransformCachedModuleHook = (
	this: PluginContext,
	options: {
		ast: ProgramNode;
		attributes: Record<string, string>;
		code: string;
		id: string;
		meta: CustomPluginOptions;
		moduleSideEffects: boolean | 'no-treeshake';
		resolvedSources: ResolvedIdMap;
		syntheticNamedExports: boolean | string;
	}
) => boolean | NullValue;

export type IsExternal = (
	source: string,
	importer: string | undefined,
	isResolved: boolean
) => boolean;

export type HasModuleSideEffects = (id: string, external: boolean) => boolean;

export type LoadResult = SourceDescription | string | NullValue;

export type LoadHook = (
	this: PluginContext,
	id: string,
	// temporarily marked as optional for better Vite type-compatibility
	options?:
		| {
				// unused, temporarily added for better Vite type-compatibility
				ssr?: boolean | undefined;
				// temporarily marked as optional for better Vite type-compatibility
				attributes?: Record<string, string>;
		  }
		| undefined
) => LoadResult;

export interface TransformPluginContext extends PluginContext {
	debug: LoggingFunctionWithPosition;
	error: (error: RollupError | string, pos?: number | { column: number; line: number }) => never;
	getCombinedSourcemap: () => SourceMap;
	info: LoggingFunctionWithPosition;
	warn: LoggingFunctionWithPosition;
}

export type TransformResult = string | NullValue | Partial<SourceDescription>;

export type TransformHook = (
	this: TransformPluginContext,
	code: string,
	id: string,
	// temporarily marked as optional for better Vite type-compatibility
	options?:
		| {
				// unused, temporarily added for better Vite type-compatibility
				ssr?: boolean | undefined;
				// temporarily marked as optional for better Vite type-compatibility
				attributes?: Record<string, string>;
		  }
		| undefined
) => TransformResult;

export type ModuleParsedHook = (this: PluginContext, info: ModuleInfo) => void;

export type RenderChunkHook = (
	this: PluginContext,
	code: string,
	chunk: RenderedChunk,
	options: NormalizedOutputOptions,
	meta: { chunks: Record<string, RenderedChunk> }
) => { code: string; map?: SourceMapInput } | string | NullValue;

export type ResolveDynamicImportHook = (
	this: PluginContext,
	specifier: string | AstNode,
	importer: string,
	options: { attributes: Record<string, string>; importerAttributes: Record<string, string> }
) => ResolveIdResult;

export type ResolveImportMetaHook = (
	this: PluginContext,
	property: string | null,
	options: {
		attributes: Record<string, string>;
		chunkId: string;
		format: InternalModuleFormat;
		moduleId: string;
	}
) => string | NullValue;

export type ResolveFileUrlHook = (
	this: PluginContext,
	options: {
		attributes: Record<string, string>;
		chunkId: string;
		fileName: string;
		format: InternalModuleFormat;
		moduleId: string;
		referenceId: string;
		relativePath: string;
	}
) => string | NullValue;

export type AddonHookFunction = (
	this: PluginContext,
	chunk: RenderedChunk
) => string | Promise<string>;
export type AddonHook = string | AddonHookFunction;

export type ChangeEvent = 'create' | 'update' | 'delete';
export type WatchChangeHook = (
	this: PluginContext,
	id: string,
	change: { event: ChangeEvent }
) => void;

/**
 * use this type for plugin annotation
 * @example
 * ```ts
 * interface Options {
 * ...
 * }
 * const myPlugin: PluginImpl<Options> = (options = {}) => { ... }
 * ```
 */
export type PluginImpl<O extends object = object, A = any> = (options?: O) => Plugin<A>;

export type OutputBundle = Record<string, OutputAsset | OutputChunk>;

export type PreRenderedChunkWithFileName = PreRenderedChunk & { fileName: string };

export interface ImportedInternalChunk {
	type: 'internal';
	fileName: string;
	resolvedImportPath: string;
	chunk: PreRenderedChunk;
}

export interface ImportedExternalChunk {
	type: 'external';
	fileName: string;
	resolvedImportPath: string;
}

export type DynamicImportTargetChunk = ImportedInternalChunk | ImportedExternalChunk;

// 函数插件钩子名称枚举
export interface FunctionPluginHooks {
	// 自定义 chunk 哈希值
	augmentChunkHash: (this: PluginContext, chunk: RenderedChunk) => string | void;
	// 构建结束时清理资源（无论成功 / 失败
	buildEnd: (this: PluginContext, error?: Error) => void;
	// 构建启动时初始化（读取配置、创建缓存、打印日志）
	buildStart: (this: PluginContext, options: NormalizedInputOptions) => void;
	// 所有输出产物处理完成后（多输出时触发）
	closeBundle: (this: PluginContext, error?: Error) => void;
	// Watch 模式停止时触发
	closeWatcher: (this: PluginContext) => void;
	// 所有产物生成后（内存中）处理
	generateBundle: (
		this: PluginContext,
		options: NormalizedOutputOptions,
		bundle: OutputBundle,
		isWrite: boolean
	) => void;
	// 自定义模块内容加载
	load: LoadHook;
	// 模块解析为 AST 后触发
	moduleParsed: ModuleParsedHook;
	// 拦截 Rollup 日志输出
	onLog: (this: MinimalPluginContext, level: LogLevel, log: RollupLog) => boolean | NullValue;
	// 修改 / 校验输入配置
	options: (this: MinimalPluginContext, options: InputOptions) => InputOptions | NullValue;
	// 修改 / 校验输出配置
	outputOptions: (this: PluginContext, options: OutputOptions) => OutputOptions | NullValue;
	// 修改单个 chunk 的代码
	renderChunk: RenderChunkHook;
	// 自定义动态导入（import()）行为
	renderDynamicImport: (
		this: PluginContext,
		options: {
			customResolution: string | null;
			format: InternalModuleFormat;
			moduleId: string;
			targetModuleId: string | null;
			chunk: PreRenderedChunkWithFileName;
			targetChunk: PreRenderedChunkWithFileName | null;
			getTargetChunkImports: () => DynamicImportTargetChunk[] | null;
			targetModuleAttributes: Record<string, string>;
		}
	) => { left: string; right: string } | NullValue;
	// 输出阶段出错时处理
	renderError: (this: PluginContext, error?: Error) => void;
	// 产物生成前初始化
	renderStart: (
		this: PluginContext,
		outputOptions: NormalizedOutputOptions,
		inputOptions: NormalizedInputOptions
	) => void;
	// 自定义动态导入的模块解析
	resolveDynamicImport: ResolveDynamicImportHook;
	// 自定义 import.meta.url 解析
	resolveFileUrl: ResolveFileUrlHook;
	// 自定义模块路径解析规则
	resolveId: ResolveIdHook;
	// 自定义 import.meta 相关语法
	resolveImportMeta: ResolveImportMetaHook;
	// 控制缓存模块是否需要重新转换
	shouldTransformCachedModule: ShouldTransformCachedModuleHook;
	// 修改加载后的模块代码（AST / 文本替换）
	transform: TransformHook;
	// Watch 模式下文件变更时触发
	watchChange: WatchChangeHook;
	// 所有产物写入磁盘后处理
	writeBundle: (
		this: PluginContext,
		options: NormalizedOutputOptions,
		bundle: OutputBundle
	) => void;
}

// 输出阶段插件钩子名称枚举
export type OutputPluginHooks =
	| 'augmentChunkHash' // 自定义哈希值。触发时机（Rollup 计算模块哈希值后、缓存前）
	// 生成 bundle。触发时机（Rollup 渲染所有模块代码后、写入产物前）
	| 'generateBundle' 
	| 'outputOptions' // 修改 / 校验输出配置。触发时机（Rollup 解析输出配置后、产物生成前）
	| 'renderChunk' // 渲染模块代码。触发时机（Rollup 渲染模块代码后、写入产物前）
	// 渲染动态导入语句。触发时机（Rollup 渲染动态导入语句后、写入产物前）
	| 'renderDynamicImport'
	// 捕获并处理错误 （触发时机：输出阶段发生错误时（如生成产物失败、写入磁盘失败））
	| 'renderError'
	// 初始化插件状态、打印构建开始日志（触发时机：正式开始生成产物前（outputOptions 处理完成后））
	| 'renderStart' 
	// 自定义文件 URL 的解析规则（触发时机：处理 import.meta.url 或文件 URL 解析时）
	| 'resolveFileUrl'
	// 自定义 import.meta 的行为（触发时机：处理 import.meta 相关语法时）
	| 'resolveImportMeta'
	// 后续处理（如打印日志、拷贝文件、生成 HTML）。触发时机（Rollup 写入所有产物后）
	| 'writeBundle';

export type InputPluginHooks = Exclude<keyof FunctionPluginHooks, OutputPluginHooks>;

export type SyncPluginHooks =
	| 'augmentChunkHash'
	| 'onLog'
	| 'outputOptions'
	| 'renderDynamicImport'
	| 'resolveFileUrl'
	| 'resolveImportMeta';

export type AsyncPluginHooks = Exclude<keyof FunctionPluginHooks, SyncPluginHooks>;

export type FirstPluginHooks =
	| 'load'
	| 'renderDynamicImport'
	| 'resolveDynamicImport'
	| 'resolveFileUrl'
	| 'resolveId'
	| 'resolveImportMeta'
	| 'shouldTransformCachedModule';

export type SequentialPluginHooks =
	| 'augmentChunkHash'
	| 'generateBundle'
	| 'onLog'
	| 'options'
	| 'outputOptions'
	| 'renderChunk'
	| 'transform';

export type ParallelPluginHooks = Exclude<
	keyof FunctionPluginHooks | AddonHooks,
	FirstPluginHooks | SequentialPluginHooks
>;

export type AddonHooks = 'banner' | 'footer' | 'intro' | 'outro';

type MakeAsync<Function_> = Function_ extends (
	this: infer This,
	...parameters: infer Arguments
) => infer Return
	? (this: This, ...parameters: Arguments) => Return | Promise<Return>
	: never;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type ObjectHook<T, O = {}> = T | ({ handler: T; order?: 'pre' | 'post' | null } & O);

export type HookFilterExtension<K extends keyof FunctionPluginHooks> = K extends 'transform'
	? { filter?: HookFilter | undefined }
	: K extends 'load'
		? { filter?: Pick<HookFilter, 'id'> | undefined }
		: K extends 'resolveId'
			? { filter?: { id?: StringFilter<RegExp> | undefined } } | undefined
			: // eslint-disable-next-line @typescript-eslint/no-empty-object-type
				{};

export type PluginHooks = {
	[K in keyof FunctionPluginHooks]: ObjectHook<
		K extends AsyncPluginHooks ? MakeAsync<FunctionPluginHooks[K]> : FunctionPluginHooks[K],
		// eslint-disable-next-line @typescript-eslint/no-empty-object-type
		HookFilterExtension<K> & (K extends ParallelPluginHooks ? { sequential?: boolean } : {})
	>;
};

export interface OutputPlugin
	extends
	 // 第一层：继承「输出阶段钩子」的部分实现（Partial 表示所有钩子可选）
		Partial<{ [K in OutputPluginHooks]: PluginHooks[K] }>,
		// 第二层：继承「扩展钩子」的部分实现（AddonHooks 是 Rollup 扩展钩子集合）
		Partial<Record<AddonHooks, ObjectHook<AddonHook>>> {
	cacheKey?: string | undefined; // 插件缓存键（用于缓存插件结果）
	name: string; // 插件名称（用于调试）
	version?: string | undefined; // 插件版本（用于缓存）
}

export interface Plugin<A = any> extends OutputPlugin, Partial<PluginHooks> {
	// for inter-plugin communication
	api?: A | undefined;
}

export type JsxPreset = 'react' | 'react-jsx' | 'preserve' | 'preserve-react';

export type NormalizedJsxOptions =
	| NormalizedJsxPreserveOptions
	| NormalizedJsxClassicOptions
	| NormalizedJsxAutomaticOptions;

interface NormalizedJsxPreserveOptions {
	factory: string | null;
	fragment: string | null;
	importSource: string | null;
	mode: 'preserve';
}

interface NormalizedJsxClassicOptions {
	factory: string;
	fragment: string;
	importSource: string | null;
	mode: 'classic';
}

interface NormalizedJsxAutomaticOptions {
	factory: string;
	importSource: string | null;
	jsxImportSource: string;
	mode: 'automatic';
}

export type JsxOptions = Partial<NormalizedJsxOptions> & {
	preset?: JsxPreset | undefined;
};

// 预设字符串（'smallest'/'safest'/'recommended'）
export type TreeshakingPreset = 'smallest' | 'safest' | 'recommended';

export interface NormalizedTreeshakingOptions {
	// 尊重代码中的 /*#__PURE__*/ 注释（标记无副作用的函数）
	annotations: boolean;
	// 是否修正「变量声明前使用」的逻辑
	correctVarValueBeforeDeclaration: boolean;
	// 手动标记的纯函数列表
	manualPureFunctions: readonly string[];
	// 控制模块级别的副作用判断
	moduleSideEffects: HasModuleSideEffects;
	// 属性读取是否有副作用
	propertyReadSideEffects: boolean | 'always';
	// try/catch 块是否禁用摇树（关闭可优化死代码剔除）
	tryCatchDeoptimization: boolean;
	// 全局变量操作是否有副作用
	unknownGlobalSideEffects: boolean;
}

// 自定义配置对象（精细化控制）
export interface TreeshakingOptions extends Partial<
	Omit<NormalizedTreeshakingOptions, 'moduleSideEffects'>
> {
	// 控制模块级别的副作用判断
	moduleSideEffects?: ModuleSideEffectsOption | undefined;
	preset?: TreeshakingPreset | undefined;
}

interface ManualChunkMeta {
	getModuleIds: () => IterableIterator<string>;
	getModuleInfo: GetModuleInfo;
}

export type GetManualChunk = (id: string, meta: ManualChunkMeta) => string | NullValue;

export type ExternalOption =
	| (string | RegExp)[]
	| string
	| RegExp
	| ((source: string, importer: string | undefined, isResolved: boolean) => boolean | NullValue);

export type GlobalsOption = Record<string, string> | ((name: string) => string);

export type InputOption = string | string[] | Record<string, string>;

export type ManualChunksOption = Record<string, string[]> | GetManualChunk;

export type LogHandlerWithDefault = (
	level: LogLevel,
	log: RollupLog,
	defaultHandler: LogOrStringHandler
) => void;

export type LogOrStringHandler = (level: LogLevel | 'error', log: RollupLog | string) => void;

export type LogHandler = (level: LogLevel, log: RollupLog) => void;

export type ModuleSideEffectsOption = boolean | 'no-external' | string[] | HasModuleSideEffects;

export type PreserveEntrySignaturesOption = false | 'strict' | 'allow-extension' | 'exports-only';

export type SourcemapPathTransformOption = (
	relativeSourcePath: string,
	sourcemapPath: string
) => string;

export type SourcemapIgnoreListOption = (
	relativeSourcePath: string,
	sourcemapPath: string
) => boolean;

export type InputPluginOption = 
	MaybePromise< // 支持同步/异步插件（Promise 包裹）
	Plugin | // 单个合法插件实例（核心）
	NullValue | // null/undefined（无插件）
	false | // false（禁用该插件）
	InputPluginOption[] // 嵌套数组（支持多层插件列表）
	>;

export interface InputOptions {
	cache?: boolean | RollupCache | undefined;
	context?: string | undefined;
	experimentalCacheExpiry?: number | undefined;
	experimentalLogSideEffects?: boolean | undefined;
	external?: ExternalOption | undefined;
	fs?: RollupFsModule | undefined;
	input?: InputOption | undefined;
	jsx?: false | JsxPreset | JsxOptions | undefined;
	logLevel?: LogLevelOption | undefined;
	makeAbsoluteExternalsRelative?: boolean | 'ifRelativeSource' | undefined;
	maxParallelFileOps?: number | undefined;
	moduleContext?: ((id: string) => string | NullValue) | Record<string, string> | undefined;
	onLog?: LogHandlerWithDefault | undefined;
	onwarn?: WarningHandlerWithDefault | undefined;
	perf?: boolean | undefined;
	plugins?: InputPluginOption | undefined;
	preserveEntrySignatures?: PreserveEntrySignaturesOption | undefined;
	preserveSymlinks?: boolean | undefined;
	shimMissingExports?: boolean | undefined;
	strictDeprecations?: boolean | undefined;
	treeshake?: boolean | TreeshakingPreset | TreeshakingOptions | undefined;
	watch?: WatcherOptions | false | undefined;
}

export interface InputOptionsWithPlugins extends InputOptions {
	plugins: Plugin[];
}

export interface NormalizedInputOptions {
	cache: false | undefined | RollupCache;
	context: string;
	experimentalCacheExpiry: number; // 实验性缓存过期时间（秒）
	experimentalLogSideEffects: boolean; // 是否实验性记录模块副作用（警告）
	external: IsExternal; // 外部模块判断函数（是否外部依赖）
	fs: RollupFsModule; // 文件系统模块（处理文件读取/写入）
	input: string[] | Record<string, string>; // 
	jsx: false | NormalizedJsxOptions; // JSX 选项（false 禁用，否则为配置对象）
	logLevel: LogLevelOption;
	// 是否将绝对路径的外部模块转换为相对路径（ifRelativeSource 仅对相对路径生效）
	makeAbsoluteExternalsRelative: boolean | 'ifRelativeSource';
	maxParallelFileOps: number; // 最大并行文件操作数（限制文件读写并发）
	moduleContext: (id: string) => string; // 模块上下文函数（自定义模块 ID 映射）
	onLog: LogHandler;
	perf: boolean;
	plugins: Plugin[];
	// 入口点签名保留选项（控制模块导出行为）
	preserveEntrySignatures: PreserveEntrySignaturesOption;
	preserveSymlinks: boolean; // 是否保留符号链接（符号链接指向的文件）
	shimMissingExports: boolean; // 是否为缺失导出添加占位符（防止运行时错误）
	strictDeprecations: boolean; // 是否严格弃用模式（警告而不报错）
	treeshake: false | NormalizedTreeshakingOptions; // 摇树优化选项（false 禁用，否则为配置对象）
}

// 内部模块格式（Rollup 核心支持）
export type InternalModuleFormat = 'amd' | 'cjs' | 'es' | 'iife' | 'system' | 'umd';

// 导入属性键（with/assert）
export type ImportAttributesKey = 'with' | 'assert';

// 模块格式（目标输出格式）
export type ModuleFormat = InternalModuleFormat | 'commonjs' | 'esm' | 'module' | 'systemjs';

// 语法级别代码生成预设（ES5/ES2015）
type GeneratedCodePreset = 'es5' | 'es2015';

interface NormalizedGeneratedCodeOptions {
	arrowFunctions: boolean; // 是否生成箭头函数
	constBindings: boolean; // 是否用 const/let 声明变量（替代 var）
	objectShorthand: boolean;  // 是否使用对象属性简写
	reservedNamesAsProps: boolean; // 是否允许保留字作为对象属性名
	symbols: boolean;  // 是否支持 Symbol 语法
}

interface GeneratedCodeOptions extends Partial<NormalizedGeneratedCodeOptions> {
	preset?: GeneratedCodePreset | undefined;
}

export type OptionsPaths = Record<string, string> | ((id: string) => string);

// 模块互操作
export type InteropType = 'compat' | 'auto' | 'esModule' | 'default' | 'defaultOnly';

// 函数形式
export type GetInterop = (id: string | null) => InteropType;

//  AMD 模块输出格式
export type AmdOptions = (
	| {
			// 手动指定 ID（autoId 禁用/省略）
			autoId?: false | undefined; // 控制 AMD 模块 ID 的生成方式
			id: string; // AMD 模块的唯一标识（
	  }
	| {
			// 自动生成 ID（autoId 强制为 true）
			autoId: true;
			basePath?: string | undefined; // 自动生成 ID 的基础路径
			id?: undefined | undefined;
	  }
	| {
			// 无 ID（autoId 禁用/省略，且不指定 id）
			autoId?: false | undefined;
			id?: undefined | undefined;
	  }
) & {
	// 公共属性（所有子类型都能继承）
	define?: string | undefined; // 自定义 AMD 模块的 define 函数名（默认 define）
	// 强制给 AMD 导入路径添加 .js 后缀
	forceJsExtensionForImports?: boolean | undefined;
};

export type NormalizedAmdOptions = (
	| {
			autoId: false;
			id?: string | undefined;
	  }
	| {
			autoId: true;
			basePath: string;
	  }
) & {
	define: string;
	forceJsExtensionForImports: boolean;
};

type AddonFunction = (chunk: RenderedChunk) => string | Promise<string>;

type OutputPluginOption = 
	MaybePromise<OutputPlugin | // 支持同步 / 异步返回插件
	NullValue | 
	false | 
	OutputPluginOption[] 
	>;

type HashCharacters = 'base64' | 'base36' | 'hex';

export interface OutputOptions {
	amd?: AmdOptions | undefined;
	assetFileNames?: string | ((chunkInfo: PreRenderedAsset) => string) | undefined;
	banner?: string | AddonFunction | undefined;
	chunkFileNames?: string | ((chunkInfo: PreRenderedChunk) => string) | undefined;
	compact?: boolean | undefined;
	// only required for bundle.write
	dir?: string | undefined;
	dynamicImportInCjs?: boolean | undefined;
	entryFileNames?: string | ((chunkInfo: PreRenderedChunk) => string) | undefined;
	esModule?: boolean | 'if-default-prop' | undefined;
	experimentalMinChunkSize?: number | undefined;
	exports?: 'default' | 'named' | 'none' | 'auto' | undefined;
	extend?: boolean | undefined;
	/** @deprecated Use "externalImportAttributes" instead. */
	externalImportAssertions?: boolean | undefined;
	externalImportAttributes?: boolean | undefined;
	externalLiveBindings?: boolean | undefined;
	// only required for bundle.write
	file?: string | undefined;
	footer?: string | AddonFunction | undefined;
	format?: ModuleFormat | undefined;
	freeze?: boolean | undefined;
	generatedCode?: GeneratedCodePreset | GeneratedCodeOptions | undefined;
	globals?: GlobalsOption | undefined;
	hashCharacters?: HashCharacters | undefined;
	hoistTransitiveImports?: boolean | undefined;
	importAttributesKey?: ImportAttributesKey | undefined;
	indent?: string | boolean | undefined;
	inlineDynamicImports?: boolean | undefined;
	interop?: InteropType | GetInterop | undefined;
	intro?: string | AddonFunction | undefined;
	manualChunks?: ManualChunksOption | undefined;
	minifyInternalExports?: boolean | undefined;
	name?: string | undefined;
	noConflict?: boolean | undefined;
	/** @deprecated This will be the new default in Rollup 5. */
	onlyExplicitManualChunks?: boolean | undefined;
	outro?: string | AddonFunction | undefined;
	paths?: OptionsPaths | undefined;
	plugins?: OutputPluginOption | undefined;
	preserveModules?: boolean | undefined;
	preserveModulesRoot?: string | undefined;
	reexportProtoFromExternal?: boolean | undefined;
	sanitizeFileName?: boolean | ((fileName: string) => string) | undefined;
	sourcemap?: boolean | 'inline' | 'hidden' | undefined;
	sourcemapBaseUrl?: string | undefined;
	sourcemapExcludeSources?: boolean | undefined;
	sourcemapFile?: string | undefined;
	sourcemapFileNames?: string | ((chunkInfo: PreRenderedChunk) => string) | undefined;
	sourcemapIgnoreList?: boolean | SourcemapIgnoreListOption | undefined;
	sourcemapPathTransform?: SourcemapPathTransformOption | undefined;
	sourcemapDebugIds?: boolean | undefined;
	strict?: boolean | undefined;
	systemNullSetters?: boolean | undefined;
	validate?: boolean | undefined;
	virtualDirname?: string | undefined;
}

export interface NormalizedOutputOptions {
	amd: NormalizedAmdOptions;
	assetFileNames: string | ((chunkInfo: PreRenderedAsset) => string);
	banner: AddonFunction;
	chunkFileNames: string | ((chunkInfo: PreRenderedChunk) => string);
	compact: boolean;
	dir: string | undefined;
	dynamicImportInCjs: boolean;
	entryFileNames: string | ((chunkInfo: PreRenderedChunk) => string);
	esModule: boolean | 'if-default-prop';
	experimentalMinChunkSize: number;
	exports: 'default' | 'named' | 'none' | 'auto';
	extend: boolean;
	/** @deprecated Use "externalImportAttributes" instead. */
	externalImportAssertions: boolean;
	externalImportAttributes: boolean;
	externalLiveBindings: boolean;
	file: string | undefined;
	footer: AddonFunction;
	format: InternalModuleFormat;
	freeze: boolean;
	generatedCode: NormalizedGeneratedCodeOptions;
	globals: GlobalsOption;
	hashCharacters: HashCharacters;
	hoistTransitiveImports: boolean;
	importAttributesKey: ImportAttributesKey;
	indent: true | string;
	inlineDynamicImports: boolean;
	interop: GetInterop;
	intro: AddonFunction;
	manualChunks: ManualChunksOption;
	minifyInternalExports: boolean;
	name: string | undefined;
	noConflict: boolean;
	onlyExplicitManualChunks: boolean;
	outro: AddonFunction;
	paths: OptionsPaths;
	plugins: OutputPlugin[];
	preserveModules: boolean;
	preserveModulesRoot: string | undefined;
	reexportProtoFromExternal: boolean;
	sanitizeFileName: (fileName: string) => string;
	sourcemap: boolean | 'inline' | 'hidden';
	sourcemapBaseUrl: string | undefined;
	sourcemapExcludeSources: boolean;
	sourcemapFile: string | undefined;
	sourcemapFileNames: string | ((chunkInfo: PreRenderedChunk) => string) | undefined;
	sourcemapIgnoreList: SourcemapIgnoreListOption;
	sourcemapPathTransform: SourcemapPathTransformOption | undefined;
	sourcemapDebugIds: boolean;
	strict: boolean;
	systemNullSetters: boolean;
	validate: boolean;
	virtualDirname: string;
}

export type WarningHandlerWithDefault = (
	warning: RollupLog,
	defaultHandler: LoggingFunction
) => void;

export type SerializedTimings = Record<string, [number, number, number]>;

export interface PreRenderedAsset {
	/** @deprecated Use "names" instead. */
	name: string | undefined;
	names: string[];
	/** @deprecated Use "originalFileNames" instead. */
	originalFileName: string | null;
	originalFileNames: string[];
	source: string | Uint8Array;
	type: 'asset';
}

export interface OutputAsset extends PreRenderedAsset {
	fileName: string;
	needsCodeReference: boolean;
}

export interface RenderedModule {
	readonly code: string | null;
	originalLength: number;
	removedExports: string[];
	renderedExports: string[];
	renderedLength: number;
}

export interface PreRenderedChunk {
	// Chunk 最终导出的变量名列表
	exports: string[];
	// 门面模块 ID（入口 Chunk 对应的源文件路径）
	facadeModuleId: string | null;
	 // 是否为动态入口（异步导入触发的 Chunk）
	isDynamicEntry: boolean;
	// 是否为显式入口（配置的 input 对应的 Chunk）
	isEntry: boolean;
	// 是否为隐式入口（自动生成的公共 Chunk）
	isImplicitEntry: boolean;
	// Chunk 包含的所有源模块 ID（文件路径）
	moduleIds: string[];
	name: string; // Chunk 的逻辑名称（非输出文件名）
	type: 'chunk'; // 固定值，标识这是代码块（区别于 asset 资源）
}

export interface RenderedChunk extends PreRenderedChunk {
	// 当前 Chunk 中动态导入的其他 Chunk 文件名（异步导入）
	dynamicImports: string[];
	// 当前 Chunk 的输出文件名（含后缀）
	fileName: string;
	// 当前 Chunk 执行前隐式加载的 Chunk 列表（如公共依赖、预加载 Chunk）
	implicitlyLoadedBefore: string[];
	// 当前 Chunk 从其他 Chunk 导入的具体绑定（变量 / 函数名） 映射
	importedBindings: Record<string, string[]>;
	// 当前 Chunk 中静态导入的其他 Chunk 文件名（同步导入）
	imports: string[];
	// 当前 Chunk 包含的所有源模块映射（键 = 源文件路径，值 = 模块详情）
	modules: Record<string, RenderedModule>;
	// 当前 Chunk 引用的非 JS 文件路径（如 CSS、JSON、WASM）
	referencedFiles: string[];
}

export interface OutputChunk extends RenderedChunk {
	code: string;
	map: SourceMap | null;
	sourcemapFileName: string | null;
	preliminaryFileName: string;
}

export type SerializablePluginCache = Record<string, [number, any]>;

export interface RollupCache {
	modules: ModuleJSON[];
	plugins?: Record<string, SerializablePluginCache>;
}

export interface RollupOutput {
	output: [OutputChunk, ...(OutputChunk | OutputAsset)[]];
}

// 一次 Rollup 构建的实例对象
export interface RollupBuild {
	// 构建缓存（用于 watch 模式增量构建，避免重复解析模块）
	cache: RollupCache | undefined;
  // 关闭构建实例，释放内存 / 文件句柄（必须调用，避免内存泄漏）
	close: () => Promise<void>;
	// 构建实例是否已关闭（布尔值，防止重复关闭）
	closed: boolean;
	// ES2022 异步销毁符号，等价于 close()，支持 using 语法自动销毁
	[Symbol.asyncDispose](): Promise<void>;
	// 生成打包产物（仅在内存中，不写入磁盘）
	generate: (outputOptions: OutputOptions) => Promise<RollupOutput>;
	// 获取构建耗时统计（用于性能分析，可选实现）
	getTimings?: (() => SerializedTimings) | undefined;
	// 本次构建涉及的所有文件路径（用于 watch 模式监听文件变更）
	watchFiles: string[];
	// 生成产物并写入磁盘（等同于 CLI 打包的最终效果）
	write: (options: OutputOptions) => Promise<RollupOutput>;
}

export interface RollupOptions extends InputOptions {
	// This is included for compatibility with config files but ignored by rollup.rollup
	output?: OutputOptions | OutputOptions[] | undefined;
}

export interface MergedRollupOptions extends InputOptionsWithPlugins {
	output: OutputOptions[];
}

export function rollup(options: RollupOptions): Promise<RollupBuild>;

export interface ChokidarOptions {
	// 是否每次触发事件时都调用 fs.stat() 获取文件信息
	alwaysStat?: boolean | undefined;
	// 处理「原子写入」的文件事件
	atomic?: boolean | number | undefined;
	// 等待文件「写入完成」后再触发事件
	awaitWriteFinish?:
		| {
				pollInterval?: number | undefined; // 检查文件大小的间隔（ms），默认 100
				stabilityThreshold?: number | undefined; // 文件大小稳定的时间（ms），默认 2000
		  }
		| boolean
		| undefined;
	// 监听二进制文件的轮询间隔（ms）
	binaryInterval?: number | undefined;
	// 监听的工作目录（相对路径的基准）
	cwd?: string | undefined;
	// 监听目录的深度（递归层级）
	depth?: number | undefined;
	// 是否禁用 glob 路径解析
	disableGlobbing?: boolean | undefined;
	// 是否跟随符号链接
	followSymlinks?: boolean | undefined;
	// 是否忽略初始扫描
	ignoreInitial?: boolean | undefined;
	// 是否忽略文件权限错误
	ignorePermissionErrors?: boolean | undefined;
	// 忽略不需要监听的文件 / 目录
	ignored?: any | undefined;
	// 轮询间隔（ms），仅 usePolling: true 时生效
	interval?: number | undefined;
	// 监听进程是否持续运行（不退出）
	persistent?: boolean | undefined;
	// 是否使用 macOS 原生的 fsevents 模块
	useFsEvents?: boolean | undefined;
	// 是否使用轮询模式（解决 Docker / 网络文件系统监听失效，默认 false）
	usePolling?: boolean | undefined;
}

export type RollupWatchHooks = 'onError' | 'onStart' | 'onBundleStart' | 'onBundleEnd' | 'onEnd';

export interface WatcherOptions {
	// 允许「输入文件（源码）」放在「输出目录（dist）」中
	allowInputInsideOutputPath?: boolean | undefined;
	// 文件变更后，延迟 N 毫秒再触发重新打包
	buildDelay?: number | undefined;
	// 传递给底层监听库 chokidar 的配置
	chokidar?: ChokidarOptions | undefined;
	// 重新打包时是否清空终端屏幕
	clearScreen?: boolean | undefined;
	// 排除不需要监听的文件 / 目录
	exclude?: string | RegExp | (string | RegExp)[] | undefined;
	// 指定需要监听的文件 / 目录
	include?: string | RegExp | (string | RegExp)[] | undefined;
	// 重新打包时是否跳过「写入文件到磁盘」
	skipWrite?: boolean | undefined;
	// 文件失效（变更 / 删除）时的回调函数
	onInvalidate?: ((id: string) => void) | undefined;
}

export interface RollupWatchOptions extends InputOptions {
	output?: OutputOptions | OutputOptions[] | undefined;
	watch?: WatcherOptions | false | undefined;
}

export type AwaitedEventListener<
	T extends Record<string, (...parameters: any) => any>,
	K extends keyof T
> = (...parameters: Parameters<T[K]>) => void | Promise<void>;

export interface AwaitingEventEmitter<T extends Record<string, (...parameters: any) => any>> {
	close(): Promise<void>;
	emit<K extends keyof T>(event: K, ...parameters: Parameters<T[K]>): Promise<unknown>;
	/**
	 * Removes an event listener.
	 */
	off<K extends keyof T>(event: K, listener: AwaitedEventListener<T, K>): this;
	/**
	 * Registers an event listener that will be awaited before Rollup continues.
	 * All listeners will be awaited in parallel while rejections are tracked via
	 * Promise.all.
	 */
	on<K extends keyof T>(event: K, listener: AwaitedEventListener<T, K>): this;
	/**
	 * Registers an event listener that will be awaited before Rollup continues.
	 * All listeners will be awaited in parallel while rejections are tracked via
	 * Promise.all.
	 * Listeners are removed automatically when removeListenersForCurrentRun is
	 * called, which happens automatically after each run.
	 */
	onCurrentRun<K extends keyof T>(
		event: K,
		listener: (...parameters: Parameters<T[K]>) => Promise<ReturnType<T[K]>>
	): this;
	removeAllListeners(): this;
	removeListenersForCurrentRun(): this;
}

export type RollupWatcherEvent =
	| { code: 'START' }
	| { code: 'BUNDLE_START'; input?: InputOption | undefined; output: readonly string[] }
	| {
			code: 'BUNDLE_END';
			duration: number;
			input?: InputOption | undefined;
			output: readonly string[];
			result: RollupBuild;
	  }
	| { code: 'END' }
	| { code: 'ERROR'; error: RollupError; result: RollupBuild | null };

export type RollupWatcher = AwaitingEventEmitter<{
	change: (id: string, change: { event: ChangeEvent }) => void;
	close: () => void;
	event: (event: RollupWatcherEvent) => void;
	restart: () => void;
}>;

export function watch(config: RollupWatchOptions | RollupWatchOptions[]): RollupWatcher;

interface AstNodeLocation {
	end: number;
	start: number;
}

type OmittedEstreeKeys =
	| 'loc'
	| 'range'
	| 'leadingComments'
	| 'trailingComments'
	| 'innerComments'
	| 'comments';
type RollupAstNode<T> = Omit<T, OmittedEstreeKeys> & AstNodeLocation;

type ProgramNode = RollupAstNode<estree.Program>;
export type AstNode = RollupAstNode<estree.Node>;

export function defineConfig(options: RollupOptions): RollupOptions;
export function defineConfig(options: RollupOptions[]): RollupOptions[];
export function defineConfig(optionsFunction: RollupOptionsFunction): RollupOptionsFunction;

export type RollupOptionsFunction = (
	commandLineArguments: Record<string, any>
) => MaybePromise<RollupOptions | RollupOptions[]>;

export interface RollupFsModule {
	appendFile(
		path: string,
		data: string | Uint8Array,
		options?: { encoding?: BufferEncoding | null; mode?: string | number; flag?: string | number }
	): Promise<void>;

	copyFile(source: string, destination: string, mode?: string | number): Promise<void>;

	mkdir(path: string, options?: { recursive?: boolean; mode?: string | number }): Promise<void>;

	mkdtemp(prefix: string): Promise<string>;

	readdir(path: string, options?: { withFileTypes?: false }): Promise<string[]>;
	readdir(path: string, options?: { withFileTypes: true }): Promise<RollupDirectoryEntry[]>;

	readFile(
		path: string,
		options?: { encoding?: null; flag?: string | number; signal?: AbortSignal }
	): Promise<Uint8Array>;
	readFile(
		path: string,
		options?: { encoding: BufferEncoding; flag?: string | number; signal?: AbortSignal }
	): Promise<string>;

	realpath(path: string): Promise<string>;

	rename(oldPath: string, newPath: string): Promise<void>;

	rmdir(path: string, options?: { recursive?: boolean }): Promise<void>;

	stat(path: string): Promise<RollupFileStats>;

	lstat(path: string): Promise<RollupFileStats>;

	unlink(path: string): Promise<void>;

	writeFile(
		path: string,
		data: string | Uint8Array,
		options?: { encoding?: BufferEncoding | null; mode?: string | number; flag?: string | number }
	): Promise<void>;
}

export type BufferEncoding =
	| 'ascii'
	| 'utf8'
	| 'utf16le'
	| 'ucs2'
	| 'base64'
	| 'base64url'
	| 'latin1'
	| 'binary'
	| 'hex';

export interface RollupDirectoryEntry {
	isFile(): boolean;
	isDirectory(): boolean;
	isSymbolicLink(): boolean;
	name: string;
}

export interface RollupFileStats {
	isFile(): boolean;
	isDirectory(): boolean;
	isSymbolicLink(): boolean;
	size: number;
	mtime: Date;
	ctime: Date;
	atime: Date;
	birthtime: Date;
}
