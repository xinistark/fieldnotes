window.FIELDNOTES_DATA = {
  "mode": "public",
  "entries": [
    {
      "id": "guide-01",
      "title": "如何评估大模型的真实任务表现",
      "category": "科技与工程",
      "tags": [
        "AI",
        "模型评估"
      ],
      "source": "OpenAI · Evals 入门",
      "url": "https://developers.openai.com/cookbook/examples/evaluation/getting_started_with_openai_evals",
      "summary": "评估从任务定义开始。先明确成功标准，再用代表性案例观察结果与失败类型。",
      "publishedAt": "",
      "capturedAt": "2026-01-01T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：先把成功标准写成可观察的结果，评估才不会只剩主观印象。",
      "kind": "知识导读",
      "practice": "为同一个任务准备常规、边界和异常三组案例，记录人工复核结论。",
      "question": "一个高分榜单能否代表你关心的实际任务？",
      "points": [
        "先定义任务的输入、输出和合格标准。",
        "同时记录总体表现和不同失败类型，避免平均分掩盖问题。"
      ]
    },
    {
      "id": "guide-02",
      "title": "检索增强生成怎样利用外部知识",
      "category": "科技与工程",
      "tags": [
        "AI",
        "知识管理"
      ],
      "source": "AWS · RAG 原理",
      "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/retrieval-augmented-generation-options/what-is-rag.html",
      "summary": "检索先找到相关材料，生成模型再结合这些材料组织回答。检索质量会影响最终答案。",
      "publishedAt": "",
      "capturedAt": "2026-01-02T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：检索与生成是两段不同的工作，答案不好时要先分清是哪一段出了问题。",
      "kind": "知识导读",
      "practice": "选三条常见问题，检查检索到的段落是否包含回答所需证据。",
      "question": "当资料互相矛盾时，系统应该如何呈现依据？",
      "points": [
        "文档切分与检索方式决定哪些材料会进入上下文。",
        "回答中的引用需要回到原文核对，检索到材料也可能产生误读。"
      ]
    },
    {
      "id": "guide-03",
      "title": "识别机器学习中的过拟合",
      "category": "科技与工程",
      "tags": [
        "AI",
        "模型评估"
      ],
      "source": "Google · Overfitting",
      "url": "https://developers.google.com/machine-learning/crash-course/overfitting/overfitting",
      "summary": "模型可能记住训练数据的细节，导致对新样本表现下降。验证数据有助于观察这种差距。",
      "publishedAt": "",
      "capturedAt": "2026-01-03T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：训练表现好不等于泛化好，验证集上的差距本身就是重要信号。",
      "kind": "知识导读",
      "practice": "比较训练集和验证集上的表现，检查数据划分是否符合实际使用场景。",
      "question": "模型在哪类新样本上最容易失误？",
      "points": [
        "训练表现持续改善时，验证表现仍可能恶化。",
        "保留独立测试集，用接近实际环境的数据检查泛化。"
      ]
    },
    {
      "id": "guide-04",
      "title": "把智能体用于多步骤任务",
      "category": "科技与工程",
      "tags": [
        "AI",
        "工程实践"
      ],
      "source": "OpenAI · 智能体实践指南",
      "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf",
      "summary": "智能体适合需要根据过程结果选择下一步的任务。清晰的工具边界和人工介入点有助于控制复杂度。",
      "publishedAt": "",
      "capturedAt": "2026-01-04T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：多步骤任务的价值在动态决策，边界和人工介入点要先设计好。",
      "kind": "知识导读",
      "practice": "画出任务步骤，标出需要判断、执行和人工确认的位置。",
      "question": "哪些步骤用固定规则就可以完成？",
      "points": [
        "明确每一步可调用的工具和停止条件。",
        "在高影响决策前安排人工确认，并保留过程记录。"
      ]
    },
    {
      "id": "guide-05",
      "title": "从模块边界理解工程协作",
      "category": "科技与工程",
      "tags": [
        "工程实践",
        "组织协作"
      ],
      "source": "Martin Fowler · 模块架构",
      "url": "https://martinfowler.com/articles/linking-modular-arch.html",
      "summary": "模块边界影响团队之间的协作方式。划分时同时考虑业务概念和组织沟通。",
      "publishedAt": "",
      "capturedAt": "2026-01-05T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：模块划分同时是技术决定和协作决定，边界画在哪里会影响沟通成本。",
      "kind": "知识导读",
      "practice": "列出一次功能变更涉及的团队和模块，找出反复交接的地方。",
      "question": "现有边界是否贴合团队实际负责的工作？",
      "points": [
        "业务术语一致有助于团队理解模块职责。",
        "组织结构与技术边界相互影响，调整时需要观察实际协作。"
      ]
    },
    {
      "id": "guide-06",
      "title": "用机会解决方案树整理产品发现",
      "category": "商业与产品",
      "tags": [
        "产品发现",
        "用户研究"
      ],
      "source": "Product Talk · Opportunity Solution Trees",
      "url": "https://www.producttalk.org/opportunity-solution-trees/",
      "summary": "从希望达成的结果出发，把用户机会、候选方案和假设验证联系起来。",
      "publishedAt": "",
      "capturedAt": "2026-01-06T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：机会、方案、假设分开写，能避免把某个方案误当成用户问题本身。",
      "kind": "知识导读",
      "practice": "选一个产品目标，列出三个用户机会，并为每个机会提出可验证的假设。",
      "question": "当前方案解决了哪个具体的用户问题？",
      "points": [
        "把目标、用户机会和方案分层记录。",
        "优先验证最不确定的假设，再根据证据更新机会树。"
      ]
    },
    {
      "id": "guide-07",
      "title": "如何选择值得服务的目标市场",
      "category": "商业与产品",
      "tags": [
        "产品策略",
        "用户研究"
      ],
      "source": "OpenStax · 目标市场选择",
      "url": "https://openstax.org/books/principles-marketing/pages/5-5-selecting-target-markets",
      "summary": "市场细分帮助团队识别不同客户群体的需求，再比较各群体与产品能力的匹配程度。",
      "publishedAt": "",
      "capturedAt": "2026-01-07T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：选市场不只是看规模，还要看需求与自身能力的匹配程度。",
      "kind": "知识导读",
      "practice": "按使用场景、需求强度和触达方式比较三个候选人群。",
      "question": "哪个群体的需求最清晰，也最容易验证？",
      "points": [
        "细分维度可以来自需求、行为或使用情境。",
        "比较群体规模、可触达性与产品能提供的价值。"
      ]
    },
    {
      "id": "guide-08",
      "title": "从营销计划看目标与执行",
      "category": "商业与产品",
      "tags": [
        "产品策略",
        "市场分析"
      ],
      "source": "OpenStax · 营销计划",
      "url": "https://openstax.org/books/principles-marketing/pages/2-3-purpose-and-structure-of-the-marketing-plan",
      "summary": "营销计划把目标、人群、定位和执行安排放在同一框架中，方便检查各环节是否一致。",
      "publishedAt": "",
      "capturedAt": "2026-01-08T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：计划的用处是检查目标、人群、定位与执行之间是否互相一致。",
      "kind": "知识导读",
      "practice": "为一个产品写出目标人群、价值主张、渠道和衡量指标。",
      "question": "所选渠道能否触达计划中的目标人群？",
      "points": [
        "先写清目标客户和希望改变的行为。",
        "将渠道、预算与衡量方式对应到目标。"
      ]
    },
    {
      "id": "guide-09",
      "title": "价格变化与需求弹性",
      "category": "商业与产品",
      "tags": [
        "定价",
        "需求弹性"
      ],
      "source": "OpenStax · 弹性与定价",
      "url": "https://openstax.org/books/principles-economics-3e/pages/5-3-elasticity-and-pricing",
      "summary": "需求弹性描述价格变化时需求量的相对变化。定价判断还需要考虑成本与替代品。",
      "publishedAt": "",
      "capturedAt": "2026-01-09T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：弹性是一个相对变化的比值，单看价格涨跌幅度不足以判断需求反应。",
      "kind": "知识导读",
      "practice": "对比两个价格方案的销量假设，分别计算收入并列出不确定因素。",
      "question": "用户有哪些容易获得的替代选择？",
      "points": [
        "弹性比较数量与价格的相对变化。",
        "收入变化还受销量反应影响，利润判断需要成本信息。"
      ]
    },
    {
      "id": "guide-10",
      "title": "把产品想法转成可验证假设",
      "category": "商业与产品",
      "tags": [
        "产品发现",
        "实验设计"
      ],
      "source": "Product Talk · 产品发现原则",
      "url": "https://www.producttalk.org/effective-product-discovery/",
      "summary": "产品发现需要持续连接用户证据与方案选择。先找出关键假设，再设计能够提供反馈的小测试。",
      "publishedAt": "",
      "capturedAt": "2026-01-10T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：把想法改写成可验证假设后，测试才有明确的通过与否标准。",
      "kind": "知识导读",
      "practice": "写下一个方案最不确定的假设，并设计一次低成本验证。",
      "question": "什么观察结果会让你调整当前方案？",
      "points": [
        "访谈中记录具体经历，区分观察与解释。",
        "用小规模测试检查关键假设，并记录反例。"
      ]
    },
    {
      "id": "guide-11",
      "title": "读懂经济增长与人均指标",
      "category": "经济与社会",
      "tags": [
        "经济学",
        "数据阅读"
      ],
      "source": "Our World in Data · 经济增长",
      "url": "https://ourworldindata.org/what-is-economic-growth",
      "summary": "经济增长涉及实际产出随时间的变化。比较人均指标时，还应关注人口、价格与统计口径。",
      "publishedAt": "",
      "capturedAt": "2026-01-11T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：读增长数字时先确认是总量还是人均、名义还是实际，口径不同结论不同。",
      "kind": "知识导读",
      "practice": "比较两个地区的人均实际产出，并核对单位与基期。",
      "question": "总量增长是否意味着每个人的生活都改善？",
      "points": [
        "名义产出会受到价格变化影响，实际指标用于调整这种影响。",
        "人均指标有助于比较规模不同的地区，仍需关注分配情况。"
      ]
    },
    {
      "id": "guide-12",
      "title": "通胀指标如何衡量生活成本",
      "category": "经济与社会",
      "tags": [
        "经济学",
        "数据阅读"
      ],
      "source": "OpenStax · 生活成本变化",
      "url": "https://openstax.org/books/principles-economics-3e/pages/22-2-how-to-measure-changes-in-the-cost-of-living",
      "summary": "价格指数借助一篮子商品与服务追踪价格变化。不同家庭的消费结构可能与指数权重不同。",
      "publishedAt": "",
      "capturedAt": "2026-01-12T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：价格指数是平均篮子，个人感受与指数不一致时，先看消费结构差异。",
      "kind": "知识导读",
      "practice": "列出自己的主要支出，思考它们与常见消费篮子有何差异。",
      "question": "同一通胀数字为何对应不同的生活感受？",
      "points": [
        "价格指数使用消费篮子及其权重。",
        "个人支出结构不同，体感变化可能偏离总体指数。"
      ]
    },
    {
      "id": "guide-13",
      "title": "供需变化怎样影响市场价格",
      "category": "经济与社会",
      "tags": [
        "经济学",
        "市场分析"
      ],
      "source": "OpenStax · 市场机制",
      "url": "https://openstax.org/books/principles-economics-3e/pages/4-3-the-market-system-as-an-efficient-mechanism-for-information",
      "summary": "供给和需求共同影响市场均衡。分析价格变化时，需要区分哪一侧发生了变化。",
      "publishedAt": "",
      "capturedAt": "2026-01-13T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：价格变化要先判断是供给侧还是需求侧在动，否则容易归因错误。",
      "kind": "知识导读",
      "practice": "以季节性水果为例，分别画出丰收和需求增加时可能发生的变化。",
      "question": "仅凭价格上涨，能否判断需求一定增加？",
      "points": [
        "供给变化和需求变化都可能改变均衡价格。",
        "结合成交量与其他证据，判断可能发生了哪种变化。"
      ]
    },
    {
      "id": "guide-14",
      "title": "机会成本与沉没成本",
      "category": "经济与社会",
      "tags": [
        "决策",
        "经济学"
      ],
      "source": "OpenStax · 稀缺与选择",
      "url": "https://openstax.org/books/principles-economics-3e/pages/2-key-concepts-and-summary",
      "summary": "选择一项活动意味着放弃其他可能的收益。已经无法收回的支出属于沉没成本。",
      "publishedAt": "",
      "capturedAt": "2026-01-14T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：机会成本看未来选择，沉没成本不该绑架后续决定，两者要分开算。",
      "kind": "知识导读",
      "practice": "为一个周末计划列出次优选择，比较未来投入和收益。",
      "question": "哪些过去的投入正在影响你对未来的判断？",
      "points": [
        "机会成本对应放弃的最佳替代选择。",
        "重新决策时，重点比较从现在开始的成本和收益。"
      ]
    },
    {
      "id": "guide-15",
      "title": "弹性为什么随时间尺度改变",
      "category": "经济与社会",
      "tags": [
        "定价",
        "需求弹性"
      ],
      "source": "OpenStax · 弹性章节要点",
      "url": "https://openstax.org/books/principles-economics-3e/pages/5-key-concepts-and-summary",
      "summary": "消费者与生产者调整行为需要时间。短期和长期的价格反应可能因此不同。",
      "publishedAt": "",
      "capturedAt": "2026-01-15T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：同一价格变化在短期和长期的反应不同，讨论弹性时要先说清时间尺度。",
      "kind": "知识导读",
      "practice": "比较通勤涨价后一周与一年内的替代选择。",
      "question": "时间变长后，哪些原本不可行的选择会出现？",
      "points": [
        "短期内调整设备、习惯和地点往往需要时间。",
        "长期替代选择增加时，需求反应可能更明显。"
      ]
    },
    {
      "id": "guide-16",
      "title": "地球的能量收支与气候",
      "category": "科学与自然",
      "tags": [
        "地球与宇宙",
        "气候环境"
      ],
      "source": "NASA · Earth’s Energy Budget",
      "url": "https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget/",
      "summary": "地球接收太阳辐射，也向太空释放能量。能量收支失衡会推动气候系统发生变化。",
      "publishedAt": "",
      "capturedAt": "2026-01-16T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：气候讨论可以先回到能量收支这本账，失衡的方向决定变化的方向。",
      "kind": "知识导读",
      "practice": "画出入射、反射和向外辐射三条路径，标注温室气体的作用。",
      "question": "为什么能量失衡后温度变化需要时间？",
      "points": [
        "地球吸收太阳能，也通过辐射向太空释放能量。",
        "海洋等系统储存热量，使温度响应具有时间尺度。"
      ]
    },
    {
      "id": "guide-17",
      "title": "自然选择如何改变种群",
      "category": "科学与自然",
      "tags": [
        "生命科学",
        "进化"
      ],
      "source": "OpenStax · Adaptive Evolution",
      "url": "https://openstax.org/books/biology-2e/pages/19-3-adaptive-evolution",
      "summary": "可遗传性状在特定环境中影响繁殖成功率，种群中的性状频率可能随世代改变。",
      "publishedAt": "",
      "capturedAt": "2026-01-17T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：自然选择改变的是种群中性状的频率，观察单位是世代而不是个体。",
      "kind": "知识导读",
      "practice": "用一个动植物例子区分个体变化与种群跨世代变化。",
      "question": "环境改变后，原先有利的性状还一定有利吗？",
      "points": [
        "种群中存在可遗传的差异。",
        "某些差异影响繁殖成功率，性状频率可能随世代变化。"
      ]
    },
    {
      "id": "guide-18",
      "title": "从恒星亮度寻找系外行星",
      "category": "科学与自然",
      "tags": [
        "地球与宇宙",
        "科学方法"
      ],
      "source": "NASA · What’s a transit?",
      "url": "https://science.nasa.gov/exoplanets/whats-a-transit/",
      "summary": "当行星从恒星前方经过时，观测到的亮度会略微下降。重复出现的变化可提供轨道线索。",
      "publishedAt": "",
      "capturedAt": "2026-01-18T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：凌星法看的是周期性亮度变化，重复出现才构成轨道线索。",
      "kind": "知识导读",
      "practice": "画一条示意光变曲线，标注亮度下降与重复周期。",
      "question": "为什么有些行星不会产生可观测的凌日？",
      "points": [
        "凌日发生时，恒星亮度可能周期性下降。",
        "观测几何条件会限制可以发现的行星类型。"
      ]
    },
    {
      "id": "guide-19",
      "title": "生态系统中的能量流动",
      "category": "科学与自然",
      "tags": [
        "生命科学",
        "气候环境"
      ],
      "source": "OpenStax · Energy Flow",
      "url": "https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems",
      "summary": "食物网呈现能量在不同营养层级之间的传递。生物活动会消耗能量，传递过程存在损失。",
      "publishedAt": "",
      "capturedAt": "2026-01-19T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：能量在营养层级间传递时有损失，这解释了食物网层级为何有限。",
      "kind": "知识导读",
      "practice": "为一个池塘画出生产者、消费者和分解者之间的关系。",
      "question": "改变某一营养层级会怎样影响其他层级？",
      "points": [
        "生产者将能量带入许多生态系统的食物网。",
        "各营养层级的生命活动消耗能量，传递量随之减少。"
      ]
    },
    {
      "id": "guide-20",
      "title": "实验中的变量与对照",
      "category": "科学与自然",
      "tags": [
        "科学方法",
        "实验设计"
      ],
      "source": "OpenStax · The Science of Biology",
      "url": "https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology",
      "summary": "可检验的假设需要明确的观察方法。对照条件有助于区分目标变量与其他因素的影响。",
      "publishedAt": "",
      "capturedAt": "2026-01-20T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：对照条件的意义是排除其他解释，让变量的影响能被单独观察。",
      "kind": "知识导读",
      "practice": "设计一个植物生长观察，写明变化因素、固定条件和测量方法。",
      "question": "还有哪些因素可能解释观察到的差异？",
      "points": [
        "假设需要导出可以观察或测量的结果。",
        "比较条件尽量控制其他变量，保留重复观察的记录。"
      ]
    },
    {
      "id": "guide-21",
      "title": "分散练习与知识记忆",
      "category": "人与组织",
      "tags": [
        "学习方法",
        "认知科学"
      ],
      "source": "OpenStax · Ways to Enhance Memory",
      "url": "https://openstax.org/books/psychology-2e/pages/8-4-ways-to-enhance-memory",
      "summary": "把练习分布在不同时间，并将新内容与已有知识联系起来，有助于后续提取。",
      "publishedAt": "",
      "capturedAt": "2026-01-21T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：分散练习把提取动作摊到不同时间，记忆效果来自反复提取本身。",
      "kind": "知识导读",
      "practice": "将一周的学习分成三次短练习，每次先尝试回忆上次内容。",
      "question": "哪些知识需要增加练习间隔或重新理解？",
      "points": [
        "分散安排练习可以让学习跨越多个时间点。",
        "尝试主动回忆，再核对材料以发现遗漏。"
      ]
    },
    {
      "id": "guide-22",
      "title": "快速判断中的认知偏差",
      "category": "人与组织",
      "tags": [
        "认知科学",
        "决策"
      ],
      "source": "OpenStax · Problem Solving",
      "url": "https://openstax.org/books/psychology-2e/pages/7-3-problem-solving",
      "summary": "启发式判断可以节省时间，也可能让人忽略反例。重要决策值得主动检查依据。",
      "publishedAt": "",
      "capturedAt": "2026-01-22T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：快速判断省时间但容易漏掉反例，重要决定值得多做一次依据检查。",
      "kind": "知识导读",
      "practice": "记录一个近期判断，分别写出支持证据和可能推翻它的证据。",
      "question": "你是否只注意到了符合预期的信息？",
      "points": [
        "启发式可以加快判断，也可能带来系统性偏差。",
        "主动寻找反例，有助于检查最初的印象。"
      ]
    },
    {
      "id": "guide-23",
      "title": "睡眠与学习记忆的关系",
      "category": "人与组织",
      "tags": [
        "学习方法",
        "认知科学"
      ],
      "source": "OpenStax · Sleep and Why We Sleep",
      "url": "https://openstax.org/books/psychology-2e/pages/4-2-sleep-and-why-we-sleep",
      "summary": "睡眠与学习和记忆过程有关。具体机制仍在研究中，不同任务可能涉及不同睡眠阶段。",
      "publishedAt": "",
      "capturedAt": "2026-01-23T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：睡眠与记忆的关系仍在研究中，引用时要保留这份不确定性。",
      "kind": "知识导读",
      "practice": "观察一周的学习安排与休息情况，记录主观体验时同时留意其他影响因素。",
      "question": "哪些因素会干扰你对学习效果的判断？",
      "points": [
        "睡眠的不同阶段与学习记忆存在复杂联系。",
        "观察个人学习效果时，也要留意练习方式等其他变量。"
      ]
    },
    {
      "id": "guide-24",
      "title": "组织协作中的责任与投入",
      "category": "人与组织",
      "tags": [
        "组织协作",
        "决策"
      ],
      "source": "OpenStax · 工作的社会维度",
      "url": "https://openstax.org/books/psychology-2e/pages/13-3-organizational-psychology-the-social-dimension-of-work",
      "summary": "团队能够组合不同技能，也可能出现个人贡献难以识别的情况。任务结构会影响协作体验。",
      "publishedAt": "",
      "capturedAt": "2026-01-24T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：团队协作的效果受任务结构影响，责任是否可识别是关键变量。",
      "kind": "知识导读",
      "practice": "为一项协作任务明确每个人的交付物和交接时间。",
      "question": "团队成员如何知道自己的工作对整体产生了什么影响？",
      "points": [
        "明确任务分工可以帮助成员理解自己的贡献。",
        "团队规模与任务结构会影响协调成本和参与方式。"
      ]
    },
    {
      "id": "guide-25",
      "title": "相关关系为何不足以证明因果",
      "category": "人与组织",
      "tags": [
        "科学方法",
        "决策"
      ],
      "source": "OpenStax · Approaches to Research",
      "url": "https://openstax.org/books/psychology-2e/pages/2-2-approaches-to-research",
      "summary": "观察到两个变量共同变化，可以提示关系。因果判断还需要考虑研究设计与其他可能解释。",
      "publishedAt": "",
      "capturedAt": "2026-01-25T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：相关只提示关系，因果判断还要看研究设计和替代解释。",
      "kind": "知识导读",
      "practice": "阅读一项调查时，标出变量、样本和至少一个潜在混杂因素。",
      "question": "是否存在第三个因素同时影响两个变量？",
      "points": [
        "相关系数可以描述变量之间的关系。",
        "研究设计需要考虑混杂因素与其他可能解释。"
      ]
    },
    {
      "id": "guide-26",
      "title": "用时间与地域阅读艺术史",
      "category": "文化与历史",
      "tags": [
        "艺术史",
        "文化史"
      ],
      "source": "The Met · Heilbrunn Timeline",
      "url": "https://www.metmuseum.org/essays/timeline-of-art-history",
      "summary": "艺术史可以结合年代、地域与主题理解。作品的材料、用途和交流背景有助于解释其形式。",
      "publishedAt": "",
      "capturedAt": "2026-01-26T00:00:00.000Z",
      "published": true,
      "featured": true,
      "publicNotes": "整理理解：读艺术史先定位年代与地域，再看材料和用途，形式才有解释框架。",
      "kind": "知识导读",
      "practice": "选两件不同时期的馆藏，比较材料、用途和展览说明。",
      "question": "作品的历史环境如何影响你对它的理解？",
      "points": [
        "年代和地域提供观察作品的基本坐标。",
        "材料、用途和交流背景可以帮助解释形式变化。"
      ]
    },
    {
      "id": "guide-27",
      "title": "伊斯兰艺术中的几何纹样",
      "category": "文化与历史",
      "tags": [
        "艺术史",
        "纹样设计"
      ],
      "source": "The Met · Geometric Patterns",
      "url": "https://www.metmuseum.org/essays/geometric-patterns-in-islamic-art",
      "summary": "圆、多边形等基本形状通过重复和组合形成复杂纹样。纹样可见于建筑、器物和织物。",
      "publishedAt": "",
      "capturedAt": "2026-01-27T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：复杂纹样由基本几何形状重复组合而成，秩序感来自规则而非堆叠。",
      "kind": "知识导读",
      "practice": "选一件馆藏，尝试找出重复单元并画出其排列方式。",
      "question": "相同几何单元在不同材料上会呈现怎样的效果？",
      "points": [
        "重复单元可以通过旋转、镜像和组合形成纹样。",
        "观察纹样时同时记录载体材料和空间布局。"
      ]
    },
    {
      "id": "guide-28",
      "title": "植物纹样与文化交流",
      "category": "文化与历史",
      "tags": [
        "纹样设计",
        "文化史"
      ],
      "source": "The Met · Vegetal Patterns",
      "url": "https://www.metmuseum.org/essays/vegetal-patterns-in-islamic-art",
      "summary": "植物纹样在不同历史环境中被重新组合和发展。比较具体作品有助于观察形式的延续与变化。",
      "publishedAt": "",
      "capturedAt": "2026-01-28T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：纹样在不同环境中被重新组合，比较具体作品能看到延续与变化。",
      "kind": "知识导读",
      "practice": "比较两件植物纹样作品，记录年代、地域、材料和形式。",
      "question": "相似的图案可能通过哪些途径传播？",
      "points": [
        "植物纹样会随地区、时代和媒介发生变化。",
        "比较具体作品比单凭形状推断传播关系更可靠。"
      ]
    },
    {
      "id": "guide-29",
      "title": "木刻如何改变印刷图像",
      "category": "文化与历史",
      "tags": [
        "文化史",
        "艺术史"
      ],
      "source": "The Met · Woodcut",
      "url": "https://www.metmuseum.org/essays/the-printed-image-in-the-west-woodcut",
      "summary": "木刻通过保留版面凸起部分来印出图像，适合与早期印刷书籍的图文生产结合。",
      "publishedAt": "",
      "capturedAt": "2026-01-29T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：木刻的凸版原理让图像能与早期印刷书籍一起批量生产。",
      "kind": "知识导读",
      "practice": "观察一幅木刻，区分线条、留白与画面中的重复结构。",
      "question": "印刷媒介会怎样影响图像的传播方式？",
      "points": [
        "木刻以凸起版面承载油墨形成印迹。",
        "线条与留白的安排影响图像的明暗和质感。"
      ]
    },
    {
      "id": "guide-30",
      "title": "理解艺术形式的历史背景",
      "category": "文化与历史",
      "tags": [
        "艺术史",
        "文化史"
      ],
      "source": "The Met · The Nature of Islamic Art",
      "url": "https://www.metmuseum.org/essays/the-nature-of-islamic-art",
      "summary": "不同地区的艺术传统在历史交流中相互影响。理解作品时应留意其地域、时代与使用场景。",
      "publishedAt": "",
      "capturedAt": "2026-01-30T00:00:00.000Z",
      "published": true,
      "publicNotes": "整理理解：理解艺术形式要放回其地域、时代与使用场景，避免只看表面风格。",
      "kind": "知识导读",
      "practice": "为一件作品写出年代、地点、材料和用途，再阅读馆方解释。",
      "question": "哪些背景信息改变了你最初对作品的判断？",
      "points": [
        "理解艺术形式需要关注其制作与使用的背景。",
        "同一地区不同时期的作品可能呈现多种传统。"
      ]
    }
  ]
};
