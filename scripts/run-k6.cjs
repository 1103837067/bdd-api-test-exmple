#!/usr/bin/env node
const { build } = require('vite');
const { execSync } = require('child_process');
const glob = require('glob');
const path = require('path');

async function main() {
  // 1. 解析命令行参数
  const args = process.argv.slice(2);
  const pattern = args[0] || 'tests/**/performance/*.ts';

  console.log(`🔍 查找测试文件: ${pattern}`);
  const files = glob.sync(pattern);

  if (files.length === 0) {
    console.error('❌ 未找到测试文件');
    process.exit(1);
  }

  console.log(`📦 打包 ${files.length} 个测试文件...\n`);

  // 2. 使用 Vite 打包每个测试文件
  for (const file of files) {
    const fileName = path.basename(file, '.ts');
    const outFile = path.join('dist/k6', `${fileName}.js`);

    await build({
      configFile: false,
      build: {
        lib: {
          entry: path.resolve(file),
          formats: ['cjs'],
          fileName: () => fileName + '.js',
        },
        outDir: 'dist/k6',
        emptyOutDir: false,
        rollupOptions: {
          external: /^k6(\/.*)?$/,  // K6 模块不打包
        },
        minify: false,
      },
      logLevel: 'warn',
    });

    console.log(`  ✅ ${file} → ${outFile}`);
  }

  console.log('\n🚀 开始运行测试...\n');

  // 3. 运行打包后的测试
  for (const file of files) {
    const fileName = path.basename(file, '.ts');
    const testFile = path.join('dist/k6', `${fileName}.js`);

    console.log(`\n${'='.repeat(60)}`);
    console.log(`📊 运行: ${fileName}`);
    console.log('='.repeat(60));

    try {
      execSync(`k6 run ${testFile}`, { stdio: 'inherit' });
    } catch (error) {
      console.error(`❌ 测试失败: ${fileName}`);
      process.exit(1);
    }
  }

      console.log('\n✅ 所有测试完成！');
      console.log('\n📊 HTML 报告已自动生成在 k6-reports/ 目录');
    }

    main().catch(err => {
      console.error(err);
      process.exit(1);
    });

