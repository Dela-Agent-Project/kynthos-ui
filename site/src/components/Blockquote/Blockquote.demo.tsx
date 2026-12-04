import { Blockquote, Heading, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function BasicDemo() {
  return (
    <div className="k:w-full k:max-w-xl">
      <Blockquote cite="Donald Knuth">
        <p>
          Programs are meant to be read by humans and only incidentally for computers to execute.
        </p>
      </Blockquote>
    </div>
  );
}

function ArticleDemo() {
  return (
    <div className="k:w-full k:max-w-xl">
      <Heading level={3}>Reading response</Heading>
      <Text className="k:mt-2">
        The argument turns on a distinction between code that runs and code that explains itself.
      </Text>
      <Blockquote cite="Structure and Interpretation of Computer Programs">
        <p>
          A program must be written for people to read, and only incidentally for machines to
          execute.
        </p>
      </Blockquote>
      <Text className="k:mt-2">
        That line is often quoted, but the surrounding chapter is more specific about which kinds of
        explanation the machine cannot check.
      </Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'blockquote-basic',
    title: 'Quote with attribution',
    description:
      'The cite prop renders a plain <cite> line. It is not wrapped in <footer>, which would create a nested contentinfo landmark.',
    render: BasicDemo,
  },
  {
    id: 'blockquote-article',
    title: 'Inside prose',
    description: 'Vertical margins collapse with adjacent paragraphs so the quote sits in the reading rhythm.',
    render: ArticleDemo,
  },
];

export { demos };
